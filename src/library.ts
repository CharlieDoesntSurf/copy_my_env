import appIgnore from '../project_context/app/.gitignore.example?raw'
import workspaceIgnore from '../project_context/workspace/.gitignore.example?raw'
import captureIgnore from '../retrieving_data/chrome_mcp/.gitignore?raw'

declare const __APP_ENV_EXAMPLE__: string
declare const __WORKSPACE_ENV_EXAMPLE__: string

export const repo = 'https://github.com/CharlieDoesntSurf/copy_my_env'
export const zip = repo + '/archive/refs/heads/main.zip'

// Only these public examples are embedded. Never glob arbitrary .env or capture files.
const sources = import.meta.glob<string>(
  [
    '../project_context/{README.md,init.mjs}',
    '../project_context/{app,workspace}/{AGENTS.md.example,BRIEF.md}',
    '../prompt_styles/{README,setup,one-shot,style-study,reuse-code,original}.md',
    '../retrieving_data/{README.md,recipes.test.mjs}',
    '../retrieving_data/structured_api/{README.md,import.mjs,adapter.mjs,sample.json,table.sql}',
    '../retrieving_data/chrome_mcp/{README.md,index.html,serve.mjs}',
    '../supabase/{README.md,auth/README.md,edge_functions/README.md}',
    '../supabase/auth/{Notes.tsx,notes.sql,checks.sql}',
    '../supabase/edge_functions/{deno.json,deno.lock,note-count.test.ts,note-count/index.ts}',
  ],
  { query: '?raw', import: 'default', eager: true },
)

Object.assign(sources, {
  '../project_context/app/.env.example': __APP_ENV_EXAMPLE__,
  '../project_context/app/.gitignore.example': appIgnore,
  '../project_context/workspace/.env.example': __WORKSPACE_ENV_EXAMPLE__,
  '../project_context/workspace/.gitignore.example': workspaceIgnore,
  '../retrieving_data/chrome_mcp/.gitignore': captureIgnore,
})
export const files = Object.fromEntries(
  Object.entries(sources).map(([p, source]) => [p.slice(3), source]),
)
export const folders = [
  [
    'retrieving_data/structured_api',
    'API to Supabase',
    'Validate a public feed, preview rows and import by stable ID.',
  ],
  [
    'retrieving_data/chrome_mcp',
    'Chrome scraping',
    'Extract two records from a practice page and compare them with its table.',
  ],
  [
    'prompt_styles',
    'Prompt styles',
    'Copy a complete build prompt or adapt a design and code review.',
  ],
  [
    'project_context',
    'Project context',
    'Start a sibling repo with AGENTS.md, a brief and blank environment files.',
  ],
  [
    'supabase/auth',
    'Supabase Auth',
    'Add email sign-in and test that each user sees only their own notes.',
  ],
  [
    'supabase/edge_functions',
    'Edge Functions',
    'Deploy a function that counts notes for the signed-in user.',
  ],
] as const

export const prompts = [
  [
    'setup',
    'Set up my Mac',
    'Start in Codex Desktop. This prompt checks your tools and prepares a new project.',
  ],
  [
    'one-shot',
    'Build Field Notes in one shot',
    'Open ~/project/my-app in Codex. This builds a searchable notebook that works without an account.',
  ],
  [
    'style-study',
    'Study a front end',
    'Give an existing app a design pass using three public references.',
  ],
  [
    'reuse-code',
    'Use a published library',
    'Add relative timestamps with date-fns and verify the result.',
  ],
] as const

export function promptText(slug: string) {
  return files['prompt_styles/' + slug + '.md'].trim()
}

export const plugins = [
  {
    name: 'GitHub',
    icon: 'github',
    link: 'https://github.com/signup',
    action: 'Sign in and select only the repos you need. Ask Codex to list the open issues in one.',
  },
  {
    name: 'Chrome DevTools MCP',
    icon: 'chrome',
    link: 'https://www.google.com/chrome/',
    action:
      'Install Chrome, then use the terminal command below. No Google sign-in is needed for the demo.',
  },
  {
    name: 'Supabase',
    icon: 'supabase',
    link: 'https://supabase.com/dashboard',
    action:
      'Create a development project with sample data. Limit access to that project using step 7 before testing.',
  },
  {
    name: 'Vercel',
    icon: 'vercel',
    link: 'https://vercel.com/signup',
    action:
      'Authorize the right team. Ask for a list of preview deployments. Leave production untouched.',
  },
  {
    name: 'OpenAI Developers',
    icon: 'openai',
    link: 'https://developers.openai.com/',
    action:
      'Install the plugin and ask for an official documentation link. An API key is only needed for your own API calls.',
  },
  {
    name: 'Notion',
    icon: 'notion',
    link: 'https://www.notion.com/signup',
    action:
      'Connect your workspace and share a test page with the integration. Ask Codex to summarize that page.',
  },
]

declare global {
  interface Window {
    guideImages?: Record<string, string>
  }
}
export function asset(file: string) {
  return window.guideImages?.[file] ?? './' + file
}
