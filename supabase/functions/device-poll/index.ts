import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info, x-device-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
async function sha256(value: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "Server configuration unavailable" }, 500);
  const token = req.headers.get("x-device-token") ?? "";
  if (!/^[a-f0-9]{64}$/.test(token)) return json({ error: "Unauthorized" }, 401);
  const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  try {
    const body = await req.json();
    const deviceId = String(body.device_id ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(deviceId)) return json({ error: "Invalid device id" }, 400);
    const tokenHash = await sha256(token);
    const { data: credential, error: credentialError } = await supabase.from("device_credentials")
      .select("device_id,owner_id,revoked_at").eq("device_id", deviceId).eq("token_hash", tokenHash)
      .is("revoked_at", null).maybeSingle();
    if (credentialError) throw credentialError;
    if (!credential) return json({ error: "Unauthorized" }, 401);

    const now = new Date().toISOString();
    const health = body.health && typeof body.health === "object" ? body.health : {};
    await supabase.from("devices").update({
      status: "online",
      last_seen_at: now,
      capabilities: health,
    }).eq("id", deviceId).eq("owner_id", credential.owner_id).neq("status", "revoked");

    if (body.op === "poll") {
      const { data: candidates, error: candidateError } = await supabase.from("tasks")
        .select("id,kind,payload,owner_id,conversation_id,requires_approval,approved_at")
        .eq("owner_id", credential.owner_id).eq("status", "queued")
        .or("device_id.is.null,device_id.eq." + deviceId)
        .order("created_at", { ascending: true }).limit(5);
      if (candidateError) throw candidateError;

      for (const candidate of candidates ?? []) {
        if (candidate.requires_approval && !candidate.approved_at) continue;
        if (!["ollama.chat", "health.check", "comfy.status"].includes(candidate.kind)) {
          await supabase.from("tasks").update({ status: "failed", error: "Task kind not enabled on this agent.", completed_at: now })
            .eq("id", candidate.id).eq("status", "queued").eq("owner_id", credential.owner_id);
          continue;
        }
        const { data: claimed, error: claimError } = await supabase.from("tasks").update({
          status: "running", device_id: deviceId, started_at: now, updated_at: now,
        }).eq("id", candidate.id).eq("owner_id", credential.owner_id).eq("status", "queued")
          .select("id,kind,payload,conversation_id").maybeSingle();
        if (claimError) throw claimError;
        if (claimed) return json({ task: claimed });
      }
      return json({ task: null });
    }

    if (body.op === "complete") {
      const taskId = String(body.task_id ?? "");
      if (!/^[0-9a-f-]{36}$/i.test(taskId)) return json({ error: "Invalid task id" }, 400);
      const ok = body.ok === true;
      const result = body.result && typeof body.result === "object" ? body.result : null;
      const errorText = ok ? null : String(body.error ?? "Agent task failed").slice(0, 2000);
      const { data: task, error: taskError } = await supabase.from("tasks").update({
        status: ok ? "completed" : "failed", result: ok ? result : null,
        error: errorText, completed_at: now, updated_at: now,
      }).eq("id", taskId).eq("device_id", deviceId).eq("owner_id", credential.owner_id)
        .eq("status", "running").select("id,conversation_id").maybeSingle();
      if (taskError) throw taskError;
      if (!task) return json({ error: "Task not found or not owned by this device" }, 404);

      if (ok && task.conversation_id && typeof result?.content === "string" && result.content.length) {
        const { error: messageError } = await supabase.from("messages").insert({
          owner_id: credential.owner_id, conversation_id: task.conversation_id,
          role: "assistant", content: result.content.slice(0, 20000),
          metadata: { model: result.model ?? null, runtime: result.runtime ?? "local-agent" },
        });
        if (messageError) throw messageError;
      }
      await supabase.from("task_events").insert({
        owner_id: credential.owner_id, task_id: taskId, device_id: deviceId,
        event_type: ok ? "completed" : "failed",
        payload: { error: errorText, model: result?.model ?? null },
      });
      return json({ received: true });
    }

    return json({ error: "Unsupported operation" }, 400);
  } catch (error) {
    console.error("device-poll error", error);
    return json({ error: "Agent request failed. Check server logs." }, 500);
  }
});
