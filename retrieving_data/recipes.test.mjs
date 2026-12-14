import assert from 'node:assert/strict'
import test from 'node:test'
import { acquire, normalize, upsert } from './structured_api/adapter.mjs'

test('the fixture is offline and projects only allowed fields', async () => {
  const sample = await acquire('fixture', () => assert.fail('Unexpected network access'))
  sample.data[0].extra = 'ignore'
  const rows = normalize(sample)
  assert.deepEqual(rows.map(r => [r.repo_id, r.stars]), [['101', 12], ['102', 0]])
  assert.equal('extra' in rows[0], false)
})

test('reject the entire batch on ambiguous IDs or missing metrics', async () => {
  const sample = await acquire('fixture')
  const [r] = sample.data
  for (const data of [[], [r, r], [r, null], [{ ...r, id: 2 ** 53 }], [{ ...r, stargazers_count: null }]]) {
    assert.throws(() => normalize({ ...sample, data }))
  }
})

test('live read sends no credentials and reports an upstream error', async () => {
  await assert.rejects(acquire('github', async (url, init) => {
    assert.equal(new URL(url).origin, 'https://api.github.com')
    assert.deepEqual(Object.keys(init.headers), ['Accept'])
    return new Response(null, { status: 403 })
  }), /HTTP 403/)
})

test('a project mismatch fails before any write', async () => {
  const env = { SUPABASE_URL: 'https://demo.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_test' }
  await assert.rejects(upsert([], 'other', env, () => assert.fail()), /Check the project/)
})

test('upserts use a composite key and refuse redirects', async () => {
  const rows = normalize(await acquire('fixture'))
  const env = { SUPABASE_URL: 'https://demo.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_test' }
  await upsert(rows, 'demo', env, async (url, init) => {
    assert.equal(url, 'https://demo.supabase.co/rest/v1/demo_repos?on_conflict=source,repo_id')
    assert.equal(init.method, 'POST')
    assert.equal(init.redirect, 'error')
    assert.equal(init.headers.apikey, env.SUPABASE_SECRET_KEY)
    assert.match(init.headers.Prefer, /resolution=merge-duplicates/)
    assert.deepEqual(JSON.parse(init.body), rows)
    return new Response(null, { status: 201 })
  })
})
