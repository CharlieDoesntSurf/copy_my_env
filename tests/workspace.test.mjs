import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

function sandbox(t) {
  const home = mkdtempSync(join(tmpdir(), 'guide-home-'))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const env = { PATH: process.env.PATH, HOME: home, USERPROFILE: home, GIT_CONFIG_NOSYSTEM: '1' }
  const run = (...args) =>
    execFileSync(process.execPath, ['project_context/init.mjs', ...args], {
      env,
      encoding: 'utf8',
      stdio: 'pipe',
    })
  return { parent: join(home, 'project'), env, run }
}

test('preview makes no changes and the helper creates an isolated sibling repo', (t) => {
  const { parent, env, run } = sandbox(t)
  const app = join(parent, 'my-app')
  assert.match(run('--dry-run'), /Preview only/)
  assert.ok(!existsSync(parent))
  run()
  const git = (...args) => execFileSync('git', args, { cwd: app, env, encoding: 'utf8' }).trim()
  assert.equal(git('branch', '--show-current'), 'main')
  assert.equal(git('check-ignore', '.env', '.env.local', '.env.example'), '.env\n.env.local')
  const file = statSync(join(parent, '.env'))
  assert.ok(file.isFile())
  if (process.platform !== 'win32') assert.equal(file.mode & 0o777, 0o600)
  for (const f of ['.env.example', 'AGENTS.md', 'BRIEF.md']) assert.ok(existsSync(join(app, f)))
  assert.throws(() => run(), /already exists/)
})

test('existing workspace files are left alone and invalid paths are rejected', (t) => {
  const { parent, run } = sandbox(t)
  assert.throws(() => run('../escape'), /Usage/)
  run('first')
  writeFileSync(join(parent, '.env'), 'KEEP=unchanged')
  assert.doesNotMatch(run('second'), /unchanged/)
  assert.equal(readFileSync(join(parent, '.env'), 'utf8'), 'KEEP=unchanged')
  assert.ok(existsSync(join(parent, 'second', '.git')))
})
