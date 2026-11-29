import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info, x-device-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}
function randomHex(bytes = 32): string {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(data, (b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "Server configuration unavailable" }, 500);
  const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  try {
    const body = await req.json();
    const code = String(body.code ?? "").trim();
    const name = String(body.name ?? "").trim().slice(0, 120);
    const platform = String(body.platform ?? "windows").slice(0, 80);
    if (!/^\d{8}$/.test(code) || !name) return json({ error: "Invalid pairing request" }, 400);

    const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const ipHash = await sha256(forwarded + (Deno.env.get("PAIRING_RATE_SALT") ?? ""));
    const { error: rateInsertError } = await supabase.from("device_pairing_attempts").insert({ ip_hash: ipHash });
    if (rateInsertError) throw rateInsertError;
    const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { count, error: rateCountError } = await supabase.from("device_pairing_attempts")
      .select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
    if (rateCountError) throw rateCountError;
    if ((count ?? 0) > 8) return json({ error: "Too many pairing attempts. Try again later." }, 429);

    const codeHash = await sha256(code);
    const { data: candidate, error: candidateError } = await supabase.from("pairing_codes")
      .select("id,owner_id").eq("code_hash", codeHash).is("used_at", null)
      .gt("expires_at", new Date().toISOString()).maybeSingle();
    if (candidateError) throw candidateError;
    if (!candidate) return json({ error: "Pairing code is invalid, expired, or already used." }, 401);

    // Conditional update makes code consumption one-time even if two agents race.
    const { data: consumed, error: consumeError } = await supabase.from("pairing_codes")
      .update({ used_at: new Date().toISOString() }).eq("id", candidate.id).is("used_at", null)
      .select("id,owner_id").maybeSingle();
    if (consumeError) throw consumeError;
    if (!consumed) return json({ error: "Pairing code has already been used." }, 409);

    const deviceToken = randomHex(32);
    const tokenHash = await sha256(deviceToken);
    const { data: device, error: deviceError } = await supabase.from("devices").insert({
      owner_id: consumed.owner_id, name, platform, status: "offline",
      capabilities: { agent_version: "0.1.0", local_first: true },
    }).select("id").single();
    if (deviceError) throw deviceError;

    const { error: credentialError } = await supabase.from("device_credentials").insert({
      device_id: device.id, owner_id: consumed.owner_id, token_hash: tokenHash,
    });
    if (credentialError) {
      await supabase.from("devices").delete().eq("id", device.id);
      throw credentialError;
    }

    return json({ device_id: device.id, device_token: deviceToken, token_storage: "local_only" });
  } catch (error) {
    console.error("pair-device error", error);
    return json({ error: "Pairing failed. Check server logs." }, 500);
  }
});
