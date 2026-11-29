import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !publishableKey || !serviceKey) return json({ error: "Server configuration unavailable" }, 500);

  const authorization = req.headers.get("Authorization") ?? "";
  const bearer = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!bearer) return json({ error: "Authentication required" }, 401);

  const userClient = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: { user }, error: authError } = await userClient.auth.getUser(bearer);
  if (authError || !user) return json({ error: "Invalid session" }, 401);

  try {
    const body = await req.json();
    const deviceId = String(body.device_id ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(deviceId)) return json({ error: "Invalid device id" }, 400);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const now = new Date().toISOString();

    const { data: device, error: deviceReadError } = await admin.from("devices")
      .select("id,status").eq("id", deviceId).eq("owner_id", user.id).maybeSingle();
    if (deviceReadError) throw deviceReadError;
    if (!device) return json({ error: "Device not found" }, 404);
    if (device.status === "revoked") return json({ revoked: true });

    // Revoke the token first so an interrupted second update cannot leave an active credential.
    const { error: credentialError } = await admin.from("device_credentials")
      .update({ revoked_at: now }).eq("device_id", deviceId).eq("owner_id", user.id).is("revoked_at", null);
    if (credentialError) throw credentialError;

    const { error: deviceError } = await admin.from("devices")
      .update({ status: "revoked", revoked_at: now }).eq("id", deviceId).eq("owner_id", user.id);
    if (deviceError) throw deviceError;

    return json({ revoked: true });
  } catch (error) {
    console.error("revoke-device error", error);
    return json({ error: "Could not revoke device. Check server logs." }, 500);
  }
});
