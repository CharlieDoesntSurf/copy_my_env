import { parseArgs } from 'node:util'
import { acquire, normalize, upsert } from './adapter.mjs'

try {
  const { values } = parseArgs({ options: {
    live: { type: 'boolean' },
    capture: { type: 'boolean' },
    write: { type: 'string' },
  } })
  if (values.live && values.capture) throw new Error('Choose one source.')
  const mode = values.live ? 'github' : values.capture ? 'chrome' : 'fixture'
  const rows = normalize(await acquire(mode))
  if (values.write !== undefined) {
    await upsert(rows, values.write, process.env)
    console.log(`Upserted ${rows.length} rows from ${mode}.`)
  } else {
    console.log(JSON.stringify({ dryRun: true, count: rows.length, rows }, null, 2))
  }
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Invalid JSON. Check the input.' : error.message)
  process.exitCode = 1
}
