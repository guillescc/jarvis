# Jarvis AI manual verification plan

Run after setting up the web app and the Windows agent. Save test dates, results, and non-sensitive logs. Never paste access tokens or private credentials into GitHub issues.

## Web app smoke tests

1. Copy root .env.example to apps/web/.env.local.
2. From repository root run npm install, npm run lint, npm run typecheck, and npm run build.
3. Start npm run dev and open http://localhost:3000.
4. Register an account, confirm its email if enabled, sign in, and sign out.
5. Create a project, start a conversation, and inspect the Supabase rows for that user.

## Tenant isolation

1. Create two separate accounts using separate browser profiles.
2. Create projects and conversations under account A.
3. Sign into account B and verify A's records are not visible in the UI or through its authenticated Supabase session.
4. Verify B cannot update or delete A's records by attempting direct REST requests with B's user session.
5. Verify device_credentials and device_pairing_attempts are not accessible using either user session.

## Desktop device test

1. Confirm Ollama is available on 127.0.0.1:11434 and ComfyUI on 127.0.0.1:8188 if installed.
2. Run python jarvis_agent.py health and record RAM/models/services.
3. Generate a one-time pairing code in Jarvis / Devices.
4. Run python jarvis_agent.py pair and enter the code.
5. Start python jarvis_agent.py run and verify the device goes online.
6. Send a short chat prompt from the web UI.
7. Confirm exactly one queued task is claimed, Ollama answers locally, and one assistant message is added to the conversation.
8. Re-use the pairing code and verify the attempt is rejected.
9. Restart the agent and verify it reconnects with the stored local token.

## Human approval safety tests

The current v1 skeleton has an approval table, owner-only resolution RPC and a server-side queue guard, but the UI does not yet generate every sensitive action class. Before enabling file deletion, publishing, GUI automation, export, email, payments or permission changes, add explicit end-to-end tests showing that:
- the task is blocked in awaiting_approval;
- the agent cannot claim it before approval;
- only the owner can approve/reject;
- rejection cancels the task;
- the approved task proceeds once and is auditable.

## Current known gaps

The local agent allowlist contains only ollama.chat, health.check, comfy.status. GUI operator, memory/resume, DaVinci workflows, FLUX/Wan generation and broader automation are not yet implemented. Their absence is intentional; do not bypass the allowlist to simulate them.
