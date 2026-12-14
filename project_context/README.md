# Give Codex the right project context

Use one parent folder for local development. Each app gets its own Git history and its own instructions. This example builds Field Notes without credentials.

```text
~/project/
├── .env                private server settings, initially blank
├── .gitignore          protects local configuration
├── AGENTS.md           conventions for work started here
├── codex_setup/        this reference repository
└── my-app/             open this folder in Codex
    ├── .git/
    ├── .gitignore
    ├── .env.example    public browser variable names
    ├── AGENTS.md       stack, boundaries and checks
    └── BRIEF.md        user journey and acceptance tests
```

## Create the example

With Git and Node 22.12+ LTS installed, run these commands in Terminal. Skip the clone if you already have the guide in this location.

```sh
mkdir -p ~/project
cd ~/project
git clone https://github.com/CharlieDoesntSurf/copy_my_env.git codex_setup
cd codex_setup
node project_context/init.mjs --dry-run
node project_context/init.mjs
```

The [helper](init.mjs) targets `~/project` even if you cloned the guide elsewhere. It preserves existing workspace files and stops if the app folder already exists. To create a different sibling, run `node project_context/init.mjs reading-list`. It initializes Git locally and leaves package installation to the build prompt.

For an existing app, merge the relevant [workspace](workspace/AGENTS.md.example) and [app](app/AGENTS.md.example) files by hand. Remove the final `.example` from instruction and ignore filenames. Keep the app's `.env.example` empty of real values.

## Check the instructions

Codex checks global guidance (usually `~/.codex/AGENTS.md`), then reads from the project root, normally the Git root, down to the working directory. Closer instructions take precedence. In a single folder, a nonempty `AGENTS.override.md` takes priority over `AGENTS.md`. See [OpenAI’s discovery guide](https://learn.chatgpt.com/docs/agent-configuration/agents-md).

Opening `my-app` normally leaves `~/project/AGENTS.md` outside that search. Keep essential rules in the [app file](app/AGENTS.md.example). Use global instructions for preferences across all projects. The app file points Codex to [BRIEF.md](app/BRIEF.md) explicitly.

Start a fresh Codex chat inside `~/project/my-app` and paste this check.

> Without editing files or opening any .env file, list the active instruction files in order. Read BRIEF.md. Summarize the first release, where notes are stored and the commands you will run to verify the build.

Expect browser storage, `npm test` and `npm run build`. Paste the [one-shot build prompt](../prompt_styles/one-shot.md) to create the app. If you change the guidance, start a fresh session.

## Keep local values private

- Leave both sets of values blank for Field Notes. The shared `.env` is a convention. Reserve shared development settings for scripts that actually need them. Keep app-specific secrets local to that app’s backend. A trusted server script must explicitly load the values it needs. Keep it outside the browser build.
- If `~/project` is already inside a Git working tree, run `git -C ~/project check-ignore -v .env` before adding secrets. Confirm an ignore rule covers the file and `git -C ~/project ls-files -- .env` returns nothing. Merge the [ignore template](workspace/.gitignore.example) if necessary.
- For [Supabase sign-in](../supabase/auth/), copy `my-app/.env.example` to `my-app/.env.local` and set only the project URL and publishable key. Restart Vite. Anyone can inspect [Vite’s public variables](https://vite.dev/guide/env-and-mode).
- Instructions guide behavior. Sandbox controls, plugin authorization and database policies determine what a tool or user can access.
