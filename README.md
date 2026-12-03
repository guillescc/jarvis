# JARVIS AI

**Hybrid, local-first personal AI workspace.** The web app is the cloud control plane; the Windows desktop agent is the execution plane. Your Ollama and ComfyUI models stay on your PC.

## Current status

- Supabase schema, RLS policies, and pairing/task Edge Functions are deployed to the connected project.
- Next.js web application source is in this repository.
- Windows agent currently supports local Ollama chat and basic health checks.
- Billing is intentionally disabled. Beta entitlements and plan/feature fields are prepared without a payment SDK or checkout.
- The application has not yet been deployed to a public web host or tested end-to-end on the owner's PC.

## Architecture

- apps/web: Next.js App Router, TypeScript, Supabase Auth SSR, dashboard, chat, projects, devices, approvals.
- apps/desktop-agent: Python agent for Windows 10/11. Connects outbound to Supabase Edge Functions.
- supabase/migrations: database schema, tenant RLS, approval transitions, pairing attempts, message role guard.
- supabase/functions: device pairing and authenticated task polling.
- docs: architecture, roadmap, billing and manual test plan.

The Director coordinates work; the Operator and Generator are planned local workers. The initial agent allowlist does not run shell commands, scripts or arbitrary code.

## Prerequisites

- Node.js 22+
- Python 3.11+
- A Supabase project (already configured for this repository)
- Ollama on 127.0.0.1:11434
- Optional ComfyUI on 127.0.0.1:8188

## Run the web app locally

1. Clone this repository.
2. Create apps/web/.env.local from the root .env.example.
3. Install and run:

```bash
npm install
npm run dev
```

4. Open http://localhost:3000 and create a beta account.

The SQL migrations in this repository correspond to the migration versions already applied to the linked Supabase project. For a new environment, apply them in order using the Supabase CLI rather than re-applying to the already migrated project.

## Pair the Windows agent

Follow apps/desktop-agent/README.md. Pairing uses a one-time code and stores the returned device token locally under the Windows AppData directory. Never commit that local config file. Never put a Supabase service-role key in the web app or desktop agent.

## Models and hardware

Model tags in apps/desktop-agent/config.example.json are defaults, not proof the models are installed. Run ollama list and set exact installed tags. The integrated Ryzen GPU does not provide dedicated NVIDIA VRAM. Confirm total system RAM before attempting DeepSeek R1 32B; use a smaller quant or the configured Qwen fallback if memory is insufficient.

## Authentication

Email/password sign-in and Google OAuth are implemented with Supabase Auth SSR and a PKCE callback. To enable Google, follow [docs/GOOGLE_SIGN_IN.md](docs/GOOGLE_SIGN_IN.md). The Google provider remains disabled until its Client ID and Client Secret are configured in the Supabase dashboard.

## Web deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Supabase is the database/auth/Edge Functions layer; Next.js still needs a separate web host.

## Billing

See docs/BILLING.md. No payment provider is selected or activated. Beta access does not require a card.

## Before production

See docs/ROADMAP.md and docs/TESTING.md. Do not call the product production-ready until tenant isolation, sign-up, pairing, local inference, failure recovery and the complete human approval flow have passed real tests.
