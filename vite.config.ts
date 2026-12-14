import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite blocks .env* requests in dev. Embed only the two blank public templates,
// keeping that protection intact and rejecting populated values at build time.
function blankTemplate(folder: 'app' | 'workspace') {
  const text = readFileSync('project_context/' + folder + '/.env.example', 'utf8')
  if (text.split(/\r?\n/).some((line) => !/^(?:\s*|#.*|[A-Z_]+=)$/.test(line))) {
    throw new Error('Only comments and blank variables belong in .env.example.')
  }
  return JSON.stringify(text)
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  envDir: false,
  define: {
    __APP_ENV_EXAMPLE__: blankTemplate('app'),
    __WORKSPACE_ENV_EXAMPLE__: blankTemplate('workspace'),
  },
})
