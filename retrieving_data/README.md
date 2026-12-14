# Retrieve data for an app

Choose the source before writing an importer. Both examples turn repository metadata into the same columns. They run on Node.js 22.12 or newer with no package install.

| What the provider offers | Recipe | What you get |
| --- | --- | --- |
| A documented endpoint or published file | [Structured API → Supabase](structured_api/) | A dry run, a sample table and an optional server-side upsert |
| An authorized page with data rendered in Chrome | [Chrome DevTools MCP](chrome_mcp/) | A local practice site and a prompt for extracting two records |

Run these commands from the repository root. The first command prints two fictional records. The second runs offline tests.

```sh
node retrieving_data/structured_api/import.mjs
node --test retrieving_data/recipes.test.mjs
```

## Reuse the pattern

1. **Acquire.** Prefer the official feed. For a browser-only source, capture just the permitted fields through Chrome MCP. Keep raw captures out of Git.
2. **Validate.** Give each row a stable source ID. Keep leading zeros on string IDs. Check row counts, duplicates and missing fields before any write. A missing metric and a measured zero have different meanings.
3. **Load.** Review the dry run. Identify the destination project and the unique key. Import twice in development and check that the row count stays the same.

The examples use the browser capture pattern from [Sassafrass](https://github.com/CharlieDoesntSurf/sassafrass_template) and the source and ID checks from a football analytics workflow. The included data is synthetic.
