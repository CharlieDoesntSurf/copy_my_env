import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'

// Serve exactly two resources. Never expose a working directory or a parent .env.
const html = await readFile(new URL('./index.html', import.meta.url))
const sample = await readFile(new URL('../structured_api/sample.json', import.meta.url))
createServer((req, res) => {
  if (req.method !== 'GET' || !['/', '/repos.json'].includes(req.url)) {
    res.writeHead(404).end()
    return
  }
  const page = req.url === '/'
  res.writeHead(200, {
    'Content-Type': page ? 'text/html; charset=utf-8' : 'application/json',
    'Cache-Control': 'no-store',
  }).end(page ? html : sample)
}).listen(4174, '127.0.0.1', () => console.log('Open http://127.0.0.1:4174/ in Chrome. Press Ctrl+C to stop.'))
