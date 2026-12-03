# Google sign-in setup

The web application includes a Google sign-in button using Supabase Auth's OAuth flow and the PKCE callback at `/auth/callback`. The application code does not contain Google client credentials.

## 1. Create a Google OAuth client

1. Open [Google Auth Platform](https://console.cloud.google.com/auth/clients) and select the Google Cloud project for Jarvis.
2. Configure the OAuth consent screen / audience. During testing, add the Google accounts that should be allowed to sign in as test users.
3. Create an OAuth client with application type **Web application**.
4. Add an authorized JavaScript origin for local development: `http://localhost:3000`.
5. Add this exact authorized redirect URI in Google Cloud:

   `https://jugplswuzrrmhyvwpzuk.supabase.co/auth/v1/callback`

6. Save the OAuth client and copy its Client ID and Client Secret.

## 2. Enable Google in Supabase

1. Open [Jarvis Supabase Auth Providers](https://supabase.com/dashboard/project/jugplswuzrrmhyvwpzuk/auth/providers).
2. Open the Google provider and enable it.
3. Paste the Google OAuth Client ID and Client Secret into the provider settings.
4. Save the provider.

The Client Secret belongs only in the Supabase provider settings. Do not add it to `.env.local`, browser code, GitHub, or the desktop agent.

## 3. Allow the application callback

Open [Supabase URL Configuration](https://supabase.com/dashboard/project/jugplswuzrrmhyvwpzuk/auth/url-configuration) and add this URL to the Redirect URLs allow list:

`http://localhost:3000/auth/callback`

Keep the Site URL as `http://localhost:3000` for local testing. When a production domain is configured, add its exact callback URL as well, for example `https://your-domain.example/auth/callback`, and add the production origin in Google Cloud.

There are two different callbacks in this setup:

- Google redirects to Supabase: `https://jugplswuzrrmhyvwpzuk.supabase.co/auth/v1/callback`.
- Supabase redirects back to Jarvis: `http://localhost:3000/auth/callback`.

## 4. Test locally

From the repository root:

```powershell
npm.cmd run dev
```

Open `http://localhost:3000/login`, choose **Continuar con Google**, and complete the Google consent flow. Jarvis should return to the dashboard with a Supabase session stored in secure HTTP-only cookies.

If Google displays an access-blocked message, check the OAuth consent screen's publishing status and its test-user list. If Jarvis shows the Google sign-in error, check that the Google provider is enabled in Supabase and that both redirect URIs match exactly.
