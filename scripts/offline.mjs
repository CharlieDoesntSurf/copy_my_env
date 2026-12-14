// Assemble a self-contained edition. It opens via file:// without a server.
import { readFileSync, writeFileSync } from 'node:fs'

const mime = { webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2' }
function data(file) {
  const type = mime[file.split('.').pop()]
  if (!type) throw new Error('Unknown asset ' + file)
  return 'data:' + type + ';base64,' + readFileSync('dist/' + file).toString('base64')
}

const images = [
  'nixon.webp',
  'mac.webp',
  'supabase-access.svg',
  'icons/github.svg',
  'icons/codex.png',
  'icons/desktop.png',
  'icons/vscode.png',
  'icons/chrome.png',
  'icons/supabase.svg',
  'icons/vercel.svg',
  'icons/openai.svg',
  'icons/notion.png',
]
const inline = Object.fromEntries(images.map((name) => [name, data(name)]))
const index = readFileSync('dist/index.html', 'utf8')
const js = index.match(/<script [^>]*src="\.\/([^"]+\.js)"><\/script>/)
const css = index.match(/<link [^>]*href="\.\/([^"]+\.css)">/)
if (!js || !css) throw new Error('Could not locate the production bundle.')
const styles = readFileSync('dist/' + css[1], 'utf8').replace(
  /url\(["']?(?:\.\/)?([\w-]+\.woff2)["']?\)/g,
  (_, file) => 'url(' + data('assets/' + file) + ')',
)
const code = readFileSync('dist/' + js[1], 'utf8').replace(/<\/script/gi, '<\\/script')
const html = index
  .replace('./nixon.webp', inline['nixon.webp'])
  .replace(css[0], () => '<style>' + styles + '</style>')
  .replace(
    js[0],
    () =>
      '<script>window.guideImages=' +
      JSON.stringify(inline) +
      '</script>\n<script type="module">' +
      code +
      '</script>',
  )
writeFileSync('dist/guide.html', html)
