# Structured API → Supabase

Build a small catalog of repositories. [GitHub’s public endpoint](https://docs.github.com/en/rest/repos/repos#list-repositories-for-a-user) returns many fields. This adapter keeps the repository ID, full name and star count, then adds a source label, URL and retrieval time in UTC.

## Preview first

Run from the repository root. No API key is needed for either preview.

```sh
# Offline sample. Expect IDs 101 and 102 with 12 and 0 stars.
node retrieving_data/structured_api/import.mjs

# Optional public read. Preview up to five repositories owned by octocat.
node retrieving_data/structured_api/import.mjs --live
```

[acquire() and normalize()](adapter.mjs) separate fetching from validation. A missing count or duplicate ID stops the entire batch. Additional provider fields never reach storage. The live example reads only page one. For a full catalog, follow the provider's pagination links and validate the combined batch.

## Try a write in a development project

1. Check the project reference in the Supabase dashboard. In that project's SQL Editor, run [table.sql](table.sql) once. The example assumes the Data API is enabled for the public schema.
2. In the private `~/project/.env` on your Mac, set `SUPABASE_URL` to `https://YOUR_PROJECT_REF.supabase.co` without a trailing slash. Set `SUPABASE_SECRET_KEY` to that development project's secret key. Keep both assignments in your editor. Never paste the key into a prompt or put it in a `VITE_` variable.
3. Replace `YOUR_PROJECT_REF` below. The script checks the URL against this reference before sending anything. Use a fresh terminal if you already exported project variables, since shell values override the env file.

```sh
node --env-file="$HOME/project/.env" retrieving_data/structured_api/import.mjs --write YOUR_PROJECT_REF
```

Run that command twice. In the SQL Editor, the following query should still return two rows. To load a fresh public sample instead, add `--live` to the write command.

```sql
select repo_id, full_name, stars, retrieved_at
from public.demo_repos where source = 'fixture'
order by repo_id;
```

The primary key pairs the source with the provider ID. A rename updates the existing record. Each [PostgREST upsert](https://docs.postgrest.org/en/stable/references/api/tables_views.html#upsert) replaces the latest values for matching IDs. Older rows absent from a later sample remain in the table.

**Access model.** This is a server-only staging table. The [secret key](https://supabase.com/docs/guides/getting-started/api-keys) uses a privileged role that bypasses row level security. The SQL [grants](https://supabase.com/docs/guides/api/securing-your-api) that role select, insert and update on this table. Browser roles receive no access. Keep the importer outside the web app and use a dedicated development project. The key can reach other resources in the same project.
