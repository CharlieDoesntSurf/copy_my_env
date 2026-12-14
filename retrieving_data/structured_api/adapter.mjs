import { readFile } from 'node:fs/promises'

const endpoint = 'https://api.github.com/users/octocat/repos?per_page=5&sort=full_name'
const fixture = new URL('./sample.json', import.meta.url)
const capture = new URL('../chrome_mcp/capture.local.json', import.meta.url)

export async function acquire(mode, request = fetch) {
  if (mode === 'chrome') {
    const { url, retrieved_at, data } = JSON.parse(await readFile(capture, 'utf8'))
    if (url !== 'http://127.0.0.1:4174/' || !Number.isFinite(Date.parse(retrieved_at)) ||
        new Date(retrieved_at).toISOString() !== retrieved_at) {
      throw new Error('Check the local fixture URL and UTC timestamp in your capture.')
    }
    return { source: mode, url, retrieved_at, data }
  }
  let data
  if (mode === 'github') {
    const response = await request(endpoint, {
      headers: { Accept: 'application/vnd.github+json' },
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}.`)
    data = await response.json()
  } else if (mode === 'fixture') {
    data = JSON.parse(await readFile(fixture, 'utf8'))
  } else {
    throw new Error('Unknown source.')
  }
  const url = mode === 'github' ? endpoint : 'sample.json'
  return { source: mode, url, retrieved_at: new Date().toISOString(), data }
}

export function normalize({ data, source, url, retrieved_at }) {
  if (!Array.isArray(data) || !data.length) throw new Error('Expected a nonempty array.')
  const seen = new Set()
  return data.map((record, index) => {
    const { id, full_name, stargazers_count } = record ?? {}
    if (!Number.isSafeInteger(id) || id <= 0 ||
        typeof full_name !== 'string' || !/^[\w.-]+\/[\w.-]+$/.test(full_name) ||
        !Number.isSafeInteger(stargazers_count) || stargazers_count < 0) {
      throw new Error(`Invalid repository at row ${index + 1}.`)
    }
    if (seen.has(id)) throw new Error(`Duplicate ID at row ${index + 1}.`)
    seen.add(id)
    return { source, repo_id: String(id), full_name, stars: stargazers_count, url, retrieved_at }
  })
}

export async function upsert(rows, projectRef, env, request = fetch) {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = env
  if (!/^[a-z0-9]+$/.test(projectRef) || url !== `https://${projectRef}.supabase.co` ||
      !key?.startsWith('sb_secret_')) {
    throw new Error('Check the project reference, exact project URL and server secret key.')
  }
  const response = await request(`${url}/rest/v1/demo_repos?on_conflict=source,repo_id`, {
    method: 'POST',
    headers: {
      apikey: key,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(rows),
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error(`Supabase returned HTTP ${response.status}. Check the project, grants and schema.`)
}
