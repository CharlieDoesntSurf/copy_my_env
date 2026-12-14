import assert from 'node:assert/strict'
import { exportJWK, generateKeyPair, SignJWT } from 'npm:jose@6.3.1'
import server from './note-count/index.ts'

const { privateKey, publicKey } = await generateKeyPair('ES256')
const kid = 'temporary-test-key'
const url = 'https://dev.invalid'
Deno.env.set('SUPABASE_URL', url)
Deno.env.set('SUPABASE_PUBLISHABLE_KEYS', JSON.stringify({ default: 'test-publishable-key' }))
Deno.env.set('SUPABASE_JWKS', JSON.stringify({ keys: [{ ...await exportJWK(publicKey), kid }] }))
const jwt = await new SignJWT({ role: 'authenticated' })
  .setIssuedAt().setSubject(crypto.randomUUID()).setAudience('authenticated')
  .setExpirationTime('5m').setIssuer(url + '/auth/v1')
  .setProtectedHeader({ alg: 'ES256', kid }).sign(privateKey)
const send = (method: string, auth = false) =>
  server.fetch(
    new Request(url + '/functions/v1/note-count', {
      method,
      headers: auth ? { Authorization: 'Bearer ' + jwt } : {},
    }),
  )

Deno.test('handles browser preflight and unauthenticated calls', async () => {
  const pre = await send('OPTIONS')
  assert.ok(pre.ok)
  assert.ok(pre.headers.has('access-control-allow-origin'))
  assert.equal((await send('POST')).status, 401)
})
Deno.test('accepts only POSTs with session and counts using caller', async () => {
  assert.equal((await send('GET', true)).status, 405)
  const orig = globalThis.fetch
  try {
    globalThis.fetch = (input, options) => {
      const req = new Request(input, options)
      assert.equal(req.method, 'HEAD')
      assert.equal(new URL(req.url).pathname, '/rest/v1/notes')
      assert.equal(req.headers.get('authorization'), 'Bearer ' + jwt)
      return Promise.resolve(new Response(null, { headers: { 'content-range': '0-2/3' } }))
    }
    const r = await send('POST', true)
    assert.equal(r.status, 200)
    assert.deepEqual(await r.json(), { count: 3 })
    globalThis.fetch = () => Promise.resolve(new Response(null, { status: 403 }))
    assert.equal((await send('POST', true)).status, 500)
  } finally {
    globalThis.fetch = orig
  }
})
