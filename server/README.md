# The server

Unfold works without a server. With one, people can sign in and keep the same progress and streak on all their devices.

It uses [Supabase](https://supabase.com), which gives a Postgres database and sign-in. The app talks to it in `src/account.ts`.

1. Create a project in Supabase.
2. Open the SQL Editor, paste all of `schema.sql` and run it.
3. In Google Cloud, create a project, fill in the consent screen, and create an OAuth client of type "Web application". The authorized redirect URI is `https://YOUR-PROJECT.supabase.co/auth/v1/callback`.
4. In Supabase, open Authentication, Sign In / Providers, Google. Turn it on and paste the client ID and client secret.
5. In Authentication, URL Configuration, set the Site URL to the address of your site, and add the same address to the Redirect URLs.
6. Put the project URL and the **publishable** key in `src/config.ts`. Both are public by design. Never put the secret key in this repository.

Each person can read and change only their own row. This is enforced by the policies in `schema.sql`, not by the app.

On the free plan, Supabase pauses a project after a week without activity. Unfold keeps working, and progress is saved again once you restore the project.
