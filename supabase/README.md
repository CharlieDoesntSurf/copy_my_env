# Add a private notebook

The setup site works without a database. These optional examples belong in your own React app and a fresh Supabase development project. They leave any browser-only notes in place.

1. [Sign in and save a note](auth/). Add email sign-in and a table that lets each user read and add their own notes.
2. [Count your notes](edge_functions/). Call an authenticated function that sees the same rows as the browser.

## Which permission controls what?

| Layer | What to configure | How to check |
| --- | --- | --- |
| Codex and Supabase MCP | Authorize a single development project and start with read-only database and documentation tools. | Ask for the table names and RLS status only. Check the project reference before allowing a change. |
| Browser | Set the project URL and publishable key in the app’s `.env.local`. Keep database passwords, secret keys and legacy service-role keys out of Vite. | Match the project URL with the dashboard. Anyone can read values bundled by Vite. |
| Auth and database | The session identifies the user. Grants allow operations on the table. Row Level Security (RLS) restricts which rows those operations can affect. | Run [the two-account checks](auth/checks.sql) in the development project. |
| Edge Function | Require a user token and query through the caller’s client. | Compare counts in separate browser profiles. |

## Limit the Codex connection

For a custom [Supabase MCP connection](https://supabase.com/docs/guides/ai-tools/mcp), replace `YOUR_PROJECT_REF` with the reference from the development dashboard URL, then authorize the connection in your browser.

```text
https://mcp.supabase.com/mcp?project_ref=YOUR_PROJECT_REF&read_only=true&features=database,docs
```

Read-only tools can still read sensitive rows. Use sample data. A scoped connection only limits tools using that connection. Check other enabled plugins, shell commands and credentials separately.

Copy into Codex to review the setup.

> Verify the development project reference with me. Inspect only schema metadata for public.notes. List its grants, RLS status and policies. Explain what a signed-out visitor, the owner and a second account can each do. Do not read user records, open environment files or change anything.

For more detail, see [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys) and [securing the Data API](https://supabase.com/docs/guides/api/securing-your-api).
