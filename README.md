# Jarvis AI

Jarvis AI is a hybrid SaaS control plane for a local-first personal AI system. The cloud application manages identity, projects, conversations, tasks, approvals, and registered desktop devices. Model inference and PC control remain on the user's Windows device through the local agent.

## Project status

Initial repository bootstrap. See `docs/ROADMAP.md` and `docs/ARCHITECTURE.md` for the implementation plan.

## Security model

- Supabase Auth for user identity.
- Row Level Security on every user-owned table.
- No service-role secrets in browser or desktop-agent configuration.
- The desktop agent connects outbound; Ollama and ComfyUI stay bound to localhost.
- Destructive actions, publishing, exports, payments, and bulk contact require explicit human approval.

## Local development

See `apps/web/README.md` and `apps/desktop-agent/README.md`.
