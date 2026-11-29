# Web deployment

## Why this is separate from Supabase

The connected Supabase project currently provides PostgreSQL, Auth, RLS, and Edge Functions. It does not host this Next.js App Router server as a complete public web app. The web UI needs a separate Next.js runtime/host.

## Vercel (quickest path for the current repository)

Vercel is the lowest-friction option for the current Next.js project:

1. Connect the GitHub account in Vercel and import `guillescc/jarvis`.
2. Keep the repository root as the project root (it is an npm workspace monorepo).
3. Framework preset: Next.js.
4. Install command: `npm install`.
5. Build command: `npm run build`.
6. Add these environment variables to Preview and Production:
   - `NEXT_PUBLIC_SUPABASE_URL=https://jugplswuzrrmhyvwpzuk.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the project's publishable key)
   - `NEXT_PUBLIC_SITE_URL` (the final deployment URL)
   - `BILLING_PROVIDER=none`
   - `BILLING_ENABLED=false`
7. After the first deployment, set Supabase Auth Site URL to the final HTTPS URL and add that URL plus the preview URL to the allowed redirect URLs. Keep localhost in the redirect list for local development.
8. Never add a service_role key to any `NEXT_PUBLIC_` variable or to the browser environment. The three Edge Functions use Supabase's server-side runtime secrets.

Use a free personal deployment only for private, non-commercial testing. Vercel describes Hobby as intended for personal/non-commercial projects; its listed Pro starting price is $20/month, before applicable taxes and any additional usage.

## Lower-cost future option

Cloudflare Workers is another possible host. Cloudflare lists a free allowance of 100,000 requests/day with a 10 ms CPU limit per invocation; the paid Workers plan starts at $5/month with larger included usage. Cloudflare's current Next.js guidance recommends vinext for new deployments, while OpenNext supports the existing Next.js App Router, SSR and Server Actions. A move to Cloudflare must be implemented and tested on this repository before production use; it is not configured yet.

## Domain

No domain is registered. Use the provider's temporary HTTPS URL during beta. Add a custom domain and update Supabase Auth redirect URLs only after the final host is chosen.
