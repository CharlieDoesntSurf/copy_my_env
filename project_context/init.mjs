import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const args = process.argv.slice(2)
const names = args.filter((arg) => arg !== '--dry-run')
const name = names[0] ?? 'my-app'
const workspace = join(homedir(), 'project')
const app = join(workspace, name)

if (names.length > 1 || !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(name)) {
  console.error('Usage: node project_context/init.mjs [app-name] [--dry-run]')
  process.exit(1)
}
if (existsSync(app)) {
  console.error(`${app} already exists. Choose another name or merge the templates manually.`)
  process.exit(1)
}

const shared = ['.gitignore', 'AGENTS.md', '.env']
const project = ['.gitignore', 'AGENTS.md', 'BRIEF.md', '.env.example']

function createFromTemplate(folder, directory, filename) {
  const destination = join(directory, filename)
  if (existsSync(destination)) {
    console.log('Keep  ', destination)
    return
  }
  console.log('Create', destination)
  if (args.includes('--dry-run')) return

  const source =
    filename.endsWith('.example') || filename === 'BRIEF.md' ? filename : filename + '.example'
  const template = readFileSync(new URL(`./${folder}/${source}`, import.meta.url))
  writeFileSync(destination, template, { flag: 'wx', mode: filename === '.env' ? 0o600 : 0o644 })
}

if (!args.includes('--dry-run')) {
  execFileSync('git', ['--version'])
  mkdirSync(workspace, { recursive: true })
  mkdirSync(app)
  execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: app })
} else {
  console.log('Preview only. No files will be written.')
  console.log('New Git repository', app)
}

for (const file of shared) createFromTemplate('workspace', workspace, file)
for (const file of project) createFromTemplate('app', app, file)

if (!args.includes('--dry-run')) {
  console.log('Check that your shared .env is ignored before adding credentials.')
  console.log('Open this folder in Codex:', app)
}
