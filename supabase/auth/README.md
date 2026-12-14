# Sign in and save a private note

This example adds a self-contained notebook to a React + TypeScript + Vite app. It uses email and password, displays the latest 20 notes and saves up to 500 characters per note. It keeps existing app data separate.

## Set up a development project

1. [Create a Supabase project](https://supabase.com/dashboard/new) for test data. In **Authentication → Providers**, enable email and password. Leave email confirmation on.
2. In **Authentication → URL Configuration**, add your exact app URL to the allowed redirects. For a default Vite server, use `http://localhost:5173/`. Include the path if your app runs under a subdirectory. Set the Site URL to your app in this test project.
3. Review [notes.sql](notes.sql) and run it once in this project's SQL Editor. If a `public.notes` table already exists, use a clean development project. The example requires the Data API with `public` exposed.
4. In **Connect**, copy the project URL and publishable key. In the **app** root, add these two lines to a Git-ignored `.env.local`, replacing both examples.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

These values ship with the browser app. Never use a secret or service-role key here. Vite reads this file when it starts, so restart the dev server after changes.

## Connect React

Run these commands in your app. Adjust the source path if the guide lives elsewhere. The copy skips an existing file with the same name.

```sh
npm install --save-exact @supabase/supabase-js@2.120.0
cp -n ~/project/codex_setup/supabase/auth/Notes.tsx src/Notes.tsx
```

Render [Notes.tsx](Notes.tsx) on a test route. A minimal `src/App.tsx` for a blank app looks like this.

```tsx
import Notes from './Notes'

export default function App() {
  return <Notes />
}
```

Run `npm run build`, then `npm run dev`. Commit the updated package manifest and lockfile with your code. If your app already creates a Supabase client, reuse that singleton in `Notes.tsx`.

## Test isolation

1. Create test account A, confirm its email, sign in and save “A only”. Refresh to check persistence.
2. In another browser profile, repeat with account B. It should see only “B only”. Sign out and check that the notes disappear. For email delivery limits, use two confirmed test users created in the development dashboard.
3. Run [checks.sql](checks.sql) separately in the development SQL Editor. It simulates two users and a signed-out visitor, checks visibility and rejects a forged owner. It rolls back its test note. Success produces no rows. A failing check raises an exception.

The app submits only `body`. The database sets `user_id` from the session. Explicit grants allow reads and inserts, while the ownership policies filter reads and check writes. Updates and deletes are intentionally unavailable. If a check fails, inspect the project URL, grants and policies before changing access.

See [password sign-in](https://supabase.com/docs/guides/auth/passwords), [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) and [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security). Continue to [Edge Functions](../edge_functions/) for a count across all your notes.
