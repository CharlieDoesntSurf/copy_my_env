# Copy my env

[Open the setup checklist](https://charliedoesntsurf.github.io/copy_my_env/) · [Read the prompts](https://charliedoesntsurf.github.io/copy_my_env/#prompts) · [Original prompt](https://charliedoesntsurf.github.io/copy_my_env/#original-prompt) · [Get the offline guide](https://charliedoesntsurf.github.io/copy_my_env/guide.html)

Set up Codex on a Mac and use one prompt to build **Field Notes**, a small searchable notebook. The first build works in your browser with no API keys. The optional recipes show how to import data, add sign-in and run an authenticated Supabase Edge Function.

## Start here

1. Get [Codex in the ChatGPT desktop app](https://chatgpt.com/download/), [GitHub Desktop](https://desktop.github.com/download/), [VS Code](https://code.visualstudio.com/download) and [Node.js LTS](https://nodejs.org/en/download) (22.12 or newer). Check `git --version` in Terminal. Install the Apple command line tools if prompted.
2. Paste the [setup prompt](prompt_styles/setup.md) into Codex **or** run the following commands. If you already have the guide, skip the clone.
3. Review the preview before running the final command. The helper creates a new Git repo at `~/project/my-app`, keeps existing workspace files and refuses to overwrite an app. It does not install packages or publish anything.

```sh
mkdir -p ~/project
cd ~/project
git clone https://github.com/CharlieDoesntSurf/copy_my_env.git codex_setup
cd codex_setup
node project_context/init.mjs --dry-run
```

```sh
node project_context/init.mjs
```

4. Open **`~/project/my-app`** in Codex. Paste the [one-shot app prompt](prompt_styles/one-shot.md). Run the app, save two notes, reload and search for one. Your local notes stay in that browser.
5. Use [step 4](https://charliedoesntsurf.github.io/copy_my_env/#setup/plugins) to connect GitHub, Chrome DevTools MCP, Supabase, Vercel, OpenAI Developers and Notion. Authorize only what your project uses. See [the permission diagram](public/supabase-access.svg) and [the Supabase guide](supabase/) before adding remote data.

## Workspace

```text
~/project/
├── .env                  optional server values, local only
├── .gitignore
├── AGENTS.md             conventions for work started in this folder
├── codex_setup/          this repository, named copy_my_env on GitHub
└── my-app/               separate Git repository
    ├── AGENTS.md         app-specific Codex instructions
    ├── BRIEF.md          product requirements and checks
    ├── .gitignore
    └── .env.example      names only
```

Keep the shared `.env` outside all app repos. Only a trusted process that loads it can use those settings. Commit blank examples and ignore real values. Use separate credentials in production. The public setup guide never needs your keys.

## What to copy

| Folder | Start with |
| --- | --- |
| [project_context/](project_context/) | A workspace helper, app instructions, a brief and empty environment templates |
| [prompt_styles/](prompt_styles/) | Setup, a one-shot build, a style study and a library integration |
| [retrieving_data/structured_api/](retrieving_data/structured_api/) | Fixture → validation → optional GitHub API → server-only Supabase upsert |
| [retrieving_data/chrome_mcp/](retrieving_data/chrome_mcp/) | A permitted browser extraction exercise using a local sample page |
| [supabase/auth/](supabase/auth/) | Email sign-in, a React notebook, SQL policies and two-account tests |
| [supabase/edge_functions/](supabase/edge_functions/) | A per-user note count with locked Deno dependencies and tests |

## Run or publish your own guide

Choose **Use this template** on GitHub for an independent copy or clone the repo as above. For a ZIP download, unzip and rename the folder to `codex_setup`. In that folder, run the following.

```sh
npm ci
npm test
npm run build
npm run dev
```

Open the local URL Vite prints. The guide uses React, TypeScript, Vite, Tailwind CSS and Lucide. Markdown and code are bundled from the same files readers can copy. Progress stays in local storage. The build also creates `dist/guide.html`, a portable copy with embedded assets. The live page’s **Save offline** link downloads it. External sites and package downloads still need internet access.

With [Google Chrome](https://www.google.com/chrome/) installed, run `npm run test:ui` after building to check responsive layouts, file links, clipboard actions, progress and offline use. The [data tests](retrieving_data/recipes.test.mjs) and [workspace tests](tests/workspace.test.mjs) run offline via `npm test`. The [Supabase checks](supabase/) have separate instructions.

To publish a copy, update the repository URL in [src/library.ts](src/library.ts) and replace the original GitHub and Pages links in the instructions. In **Settings → Pages**, select **GitHub Actions**. Push to `main` or run [the workflow](.github/workflows/pages.yml) manually. It publishes only `dist/`. Relative assets and hash navigation support a project subpath.

See [asset credits](ATTRIBUTIONS.md) for the original illustrations and product marks.
