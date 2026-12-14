# Count the signed-in user's notes

Finish [the notebook](../auth/) first. The UI lists only 20 recent notes. This [Edge Function](note-count/index.ts) returns the total visible to the caller as `{ "count": 3 }`, without transferring note text.

The browser sends the current session automatically through `client.functions.invoke('note-count')`. The function checks the user token, then queries with `ctx.supabase` so the same RLS policies apply. It accepts no owner ID. The hosted runtime provides the configuration and the wrapper handles browser preflight.

## Test before deploying

With [Deno 2](https://deno.com/) installed, run this from the guide. The first run fetches the locked dependencies. The tests generate a temporary signing key and simulate the Data API. They need no Supabase account.

```sh
cd ~/project/codex_setup/supabase/edge_functions
env -i PATH="$PATH" HOME="$HOME" deno test --frozen --allow-env note-count.test.ts
```

Both tests should pass. They check browser preflight, missing credentials, method restrictions, forwarding the caller's token, the returned count and database errors.

## Deploy to a development project

Install the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started). Run these commands from your **app** directory. If the app already has a function called `note-count`, review it before deploying anything.

```sh
supabase login
test -f supabase/config.toml || supabase init
mkdir -p supabase/functions/note-count
cp -n ~/project/codex_setup/supabase/edge_functions/note-count/index.ts supabase/functions/note-count/
```

Keep token verification enabled. If needed, add or edit this section once in the app’s `supabase/config.toml`.

```toml
[functions.note-count]
verify_jwt = true
```

Replace `YOUR_PROJECT_REF` with the reference from the same development project used by the browser. This command publishes just that function.

```sh
supabase functions deploy note-count --project-ref YOUR_PROJECT_REF
```

Change `<Notes />` to `<Notes enableCount />` in the app. Sign in as A, save two notes and click **Count all my notes**. A fresh B account should see zero. If you receive a 401, confirm the project references match and sign in again. Keep JWT verification enabled while debugging.

See [securing Edge Functions](https://supabase.com/docs/guides/functions/auth), [CORS](https://supabase.com/docs/guides/functions/cors) and [deploying a function](https://supabase.com/docs/guides/functions/deploy).
