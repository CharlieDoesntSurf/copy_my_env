import { Blocks, FolderCode, FolderGit2, Palette, ShieldCheck, SquareCode } from 'lucide-react'
import { BrandIcon, Diagram, External, FileLink, FolderList, Snippet } from './Tools'
import { plugins, promptText, repo } from './library'

const gitDesktop = 'https://desktop.github.com/download/'
export const steps = [
  {
    id: 'codex',
    label: 'Install Codex Desktop',
    icon: <BrandIcon name="codex" />,
    url: 'https://chatgpt.com/download/',
    body: (
      <>
        <p>
          Download the ChatGPT desktop app for macOS, move it to Applications and sign in. Select{' '}
          <strong>Codex</strong> in the sidebar. If your Mac already has the standalone Codex app,
          update it first.
        </p>
        <p>Open a local folder you control. Start a chat and try this read-only check.</p>
        <Snippet
          label="Codex"
          text="Tell me the current project folder and list its top-level filenames. Skip hidden files. Make no changes."
        />
        <p>
          Check the folder path before you let the agent edit anything.{' '}
          <External href="https://learn.chatgpt.com/docs/app">Desktop guide</External>
        </p>
      </>
    ),
  },
  {
    id: 'github',
    label: 'Install GitHub Desktop',
    icon: <BrandIcon name="desktop" />,
    url: gitDesktop,
    body: (
      <>
        <p>
          <External href="https://github.com/signup">Create a GitHub account</External> or sign in
          to your existing account. Open GitHub Desktop, sign in through the browser and check the
          name and email used for commits.
        </p>
        <p>
          Choose <strong>File → Clone Repository → URL</strong>. Paste the address below. Set the
          local path to <code>codex_setup</code> inside a <code>project</code> folder in your home
          directory, then click <strong>Clone</strong>.
        </p>
        <Snippet label="Repository URL" text={repo + '.git'} />
        <p>
          Confirm the History tab lists commits. If you downloaded the ZIP, unzip it and rename the
          extracted folder to <code>~/project/codex_setup</code>. Use one copy. Fork the repo first
          if you plan to publish changes to the guide.
        </p>
      </>
    ),
  },
  {
    id: 'editor',
    label: 'Install Visual Studio Code',
    icon: <BrandIcon name="vscode" />,
    url: 'https://code.visualstudio.com/download',
    body: (
      <>
        <p>
          Drag VS Code to Applications. Choose <strong>File → Open Folder</strong> and open{' '}
          <code>~/project/codex_setup</code>. Review the files before trusting the workspace.
        </p>
        <p>
          Install a current <External href="https://nodejs.org/en/download">Node.js LTS</External>{' '}
          release (22.12 or newer). In <strong>Terminal → New Terminal</strong>, check each tool. If
          macOS prompts you to install the Command Line Tools for Git, finish that installation and
          retry.
        </p>
        <Snippet text={'node --version\nnpm --version\ngit --version'} />
        <p>
          To run a copy of this guide, start the Vite server and open the local URL it prints. Use
          Control+C to stop it.
        </p>
        <Snippet text={'cd ~/project/codex_setup\nnpm ci\nnpm run dev'} />
      </>
    ),
  },
  {
    id: 'plugins',
    label: 'Connect plugins & MCP servers',
    icon: <Blocks />,
    body: (
      <>
        <p>
          In the desktop app, open <strong>Plugins</strong>, search for each service below and
          select <strong>Install</strong>. When prompted, connect your account and review the
          selected workspace and access. Availability depends on your account. Chrome uses a
          separate local MCP server.
        </p>
        <div className="connections">
          {plugins.map((p) => (
            <div key={p.icon}>
              <BrandIcon name={p.icon} />
              <div>
                <External href={p.link}>{p.name}</External>
                <p>{p.action}</p>
              </div>
            </div>
          ))}
        </div>
        <h3>Add Chrome DevTools MCP</h3>
        <p>
          Install the <External href="https://learn.chatgpt.com/docs/codex/cli">Codex CLI</External>{' '}
          if needed with <code>npm install -g @openai/codex</code>. Run <code>codex</code> in
          Terminal to sign in, then exit to the shell. The CLI also has a <code>/plugins</code>{' '}
          browser. Check for an existing Chrome connection before registering another.
        </p>
        <Snippet text="codex mcp list" />
        <p>
          If Chrome is missing, register a separate temporary Chrome profile. The server can inspect
          the pages you open there. Keep sensitive tabs in your regular browser. The command below
          uses a pinned version and disables usage reporting.
        </p>
        <Snippet
          text={
            'codex mcp add chrome-devtools -- npx -y chrome-devtools-mcp@1.16.0 --isolated --no-usage-statistics\ncodex mcp list'
          }
        />
        <p>
          Restart Codex and start a fresh chat. Confirm the tools appear in the client you use. Try
          the{' '}
          <FileLink path="retrieving_data/chrome_mcp/README.md">local extraction exercise</FileLink>
          .
        </p>
        <div className="inline-links">
          <External href="https://learn.chatgpt.com/docs/plugins">Plugins guide</External>
          <External href="https://github.com/ChromeDevTools/chrome-devtools-mcp">
            Chrome MCP reference
          </External>
        </div>
      </>
    ),
  },
  {
    id: 'permissions',
    label: 'Understand Codex permissions',
    icon: <ShieldCheck />,
    body: (
      <>
        <p>
          Check three things before approving a task. Which folder is open? Which account is
          connected? Which operations does that account allow?
        </p>
        <dl className="definition">
          <dt>Desktop and CLI</dt>
          <dd>
            Both can use <code>~/.codex/config.toml</code> and trusted project settings. The sandbox
            limits local work. Approval settings control when Codex asks before proceeding. Check
            the active settings in each client.
          </dd>
          <dt>Plugins and MCP</dt>
          <dd>
            A plugin bundles tools or instructions. MCP connects Codex to a tool server. An OAuth
            grant or a token identifies the caller. For example, your GitHub connection can read
            only the repositories that account and integration may access.
          </dd>
          <dt>Environment</dt>
          <dd>
            A CLI can inherit variables from its launching shell, subject to filtering. An app
            launched from the Dock can have a different environment. A program must load a parent{' '}
            <code>.env</code> explicitly. A nested folder alone grants no access.
          </dd>
          <dt>Git and the browser</dt>
          <dd>
            Commit blank <code>.env.example</code> files and ignore real values. A Vite build
            exposes <code>VITE_</code> values to visitors. Store production secrets separately in
            your backend host. Rotate any secret that reaches Git.
          </dd>
        </dl>
        <div className="inline-links">
          <External href="https://learn.chatgpt.com/docs/agent-approvals-security">
            Approvals
          </External>
          <External href="https://developers.openai.com/codex/config-basic/">Config</External>
          <External href="https://vite.dev/guide/env-and-mode">Vite variables</External>
        </div>
        <p>
          The diagram follows one example app, Coach Teddy. Its guest and signed-in actions
          illustrate possible policies. Your database rules decide what visitors can do.
        </p>
        <Diagram />
      </>
    ),
  },
  {
    id: 'context',
    label: 'Set up project folders & AGENTS.md',
    icon: <FolderGit2 />,
    body: (
      <>
        <p>
          Keep your apps side by side. Each gets an independent Git history. The shared{' '}
          <code>.env</code> stays local and starts with blank values. Field Notes needs no keys.
        </p>
        <Snippet
          label="Workspace"
          text={`~/project/
├── .env                  shared, private
├── AGENTS.md             workspace conventions
├── codex_setup/          this guide
└── my-app/               your new Git repository
    ├── AGENTS.md         rules Codex follows here
    ├── BRIEF.md          user flow and acceptance tests
    ├── .gitignore
    └── .env.example      names only`}
        />
        <p>
          If the setup prompt already created <code>my-app</code>, open it directly. Otherwise
          review <FileLink path="project_context/init.mjs">the setup helper</FileLink> and preview
          the changes.
        </p>
        <Snippet text={'cd ~/project/codex_setup\nnode project_context/init.mjs --dry-run'} />
        <p>
          Run the helper after checking the paths. It skips existing workspace files and refuses an
          existing app folder. Append a different app name to create another project.
        </p>
        <Snippet text={'cd ~/project/codex_setup\nnode project_context/init.mjs'} />
        <p>
          Open <code>~/project/my-app</code> in Codex. It normally reads global instructions, then
          guidance from the Git root down to your working directory. Put essential behavior in the
          app’s own <code>AGENTS.md</code>. A parent workspace file can fall outside that search.
        </p>
        <Snippet
          label="Codex"
          text="Without reading any .env files, list the instructions active here. Summarize BRIEF.md and name the checks you will run. Do not edit anything."
        />
        <div className="inline-links">
          <FileLink path="project_context/app/AGENTS.md.example">App rules</FileLink>
          <External href="https://learn.chatgpt.com/docs/agent-configuration/agents-md">
            Instruction discovery
          </External>
        </div>
        <p>
          Ready to build? Paste the{' '}
          <a className="text-link" href="#prompts/one-shot">
            one-shot Field Notes prompt
          </a>{' '}
          in the new app. You can try steps 8 and 9 on the result. The Supabase extension is
          optional.
        </p>
      </>
    ),
  },
  {
    id: 'supabase',
    label: 'Configure Supabase access',
    icon: <BrandIcon name="supabase" />,
    body: (
      <>
        <p>
          Use a test project with sample data. Compare its dashboard URL with the project reference
          below. Replace <code>YOUR_PROJECT_REF</code> before connecting.
        </p>
        <h3>Limit developer tools</h3>
        <p>
          For a project-specific connection, put this entry in the trusted app’s{' '}
          <code>.codex/config.toml</code>. Review any existing Supabase connections separately. The
          project reference targets one database. Choose the narrowest available scope during
          authorization, too. Other plugins can have broader access.
        </p>
        <Snippet
          label=".codex/config.toml"
          text={
            '[mcp_servers.supabase_dev]\nurl = "https://mcp.supabase.com/mcp?project_ref=YOUR_PROJECT_REF&read_only=true&features=database,docs"'
          }
        />
        <p>
          From the app folder, authorize the connection in the browser, then reopen the project.
          Start with a read-only request for table names and RLS status. Verify the project
          reference before allowing a write.
        </p>
        <Snippet text={'codex mcp login supabase_dev\ncodex mcp list'} />
        <h3>Limit application users</h3>
        <p>
          Follow the <FileLink path="supabase/auth/README.md">Auth example</FileLink>. The browser
          gets a project URL and publishable key. Never put a secret key or service-role key in your
          front end. These privileged keys bypass row level security (RLS).
        </p>
        <p>
          Database grants allow table operations. RLS policies restrict the rows. In this example,
          signed-out visitors have no access. Signed-in users can add and read their own notes. Test
          with two separate accounts and confirm neither can see the other’s note.
        </p>
        <div className="inline-links">
          <FileLink path="supabase/auth/checks.sql">SQL checks</FileLink>
          <FileLink path="supabase/edge_functions/README.md">Edge Function</FileLink>
          <External href="https://supabase.com/docs/guides/ai-tools/mcp">MCP setup</External>
        </div>
      </>
    ),
  },
  {
    id: 'styles',
    label: 'Study front-end styles',
    icon: <Palette />,
    body: (
      <>
        <p>
          Use these original sketches as a starting point. Choose an interaction or layout to study.
          Start with a public screen and see how it works at desktop and phone widths.
        </p>
        <div className="references">
          {[
            [
              'Robinhood',
              'https://robinhood.com/',
              'How do color and type draw attention to a key number?',
            ],
            [
              'Linear',
              'https://linear.app/',
              'How does spacing separate groups in a dense interface?',
            ],
            ['Vercel', 'https://vercel.com/', 'How do contrast and borders distinguish actions?'],
          ].map(([name, url, idea], i) => (
            <div key={name}>
              <div aria-hidden className={'sample s' + i}>
                {i === 0 ? (
                  <svg viewBox="0 0 130 44">
                    <path
                      stroke="currentColor"
                      strokeWidth="2"
                      fill="none"
                      d="M0 38L11 30L18 32L28 22L35 27L42 25L46 33L58 24L65 29L76 13L81 15L89 9L93 13L106 8L110 14L120 4L130 2"
                    />
                  </svg>
                ) : i === 1 ? (
                  <div className="issues">
                    <span>Review draft</span>
                    <span>Fix spacing</span>
                    <span>Ship preview</span>
                  </div>
                ) : (
                  <span className="preview">
                    <BrandIcon name="vercel" />
                    Deploy ↗
                  </span>
                )}
              </div>
              <External href={url}>{name}</External>
              <p>{idea}</p>
            </div>
          ))}
        </div>
        <p>
          In Chrome, inspect an element and open <strong>Computed</strong>. Record its font, line
          height, padding and colors. Translate those measurements into your own CSS variables. Use
          your own copy, assets and components.
        </p>
        <Snippet label="Style prompt" text={promptText('style-study')} />
        <External href="https://developer.chrome.com/docs/devtools/css/reference">
          Inspect computed styles
        </External>
      </>
    ),
  },
  {
    id: 'code',
    label: 'Use other developers’ code',
    icon: <SquareCode />,
    body: (
      <>
        <p>
          For a timestamp, start with{' '}
          <External href="https://github.com/date-fns/date-fns">date-fns</External>. Review the
          license, release notes, types and dependencies. Keep required notices when you
          redistribute code. If usage rights are unclear, choose a different package.
        </p>
        <p>
          Run this in the app after scaffolding. It pins the library and calls its public API with
          fixed dates. Expect “5 minutes ago”. Commit the package manifest and lockfile together.
        </p>
        <Snippet
          text={`npm install --save-exact date-fns@4.4.0
node --input-type=module <<'JS'
import { formatDistanceStrict } from 'date-fns'
const note = new Date('2026-01-01T12:00:00Z')
const now = new Date('2026-01-01T12:05:00Z')
console.log(formatDistanceStrict(note, now, { addSuffix: true }))
JS`}
        />
        <p>
          For an HTTP API, call the documented endpoint, handle errors and validate the returned
          fields. Keep privileged keys on a server. See the{' '}
          <FileLink path="retrieving_data/structured_api/README.md">API importer</FileLink>.
        </p>
        <Snippet label="Library prompt" text={promptText('reuse-code')} />
      </>
    ),
  },
  {
    id: 'files',
    label: 'Explore the starter files',
    icon: <FolderCode />,
    body: (
      <>
        <p>
          Open any folder to read its guide and copy the examples. The code and the checklist live
          together in <code>~/project/codex_setup</code>.
        </p>
        <FolderList />
        <h3>Build your first app</h3>
        <p>
          Open <code>~/project/my-app</code> in Codex and paste the prompt below. Save two notes,
          refresh and search for one to check that the app works.
        </p>
        <Snippet label="One-shot build" text={promptText('one-shot')} />
      </>
    ),
  },
]
