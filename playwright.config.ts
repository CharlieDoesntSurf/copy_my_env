import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  reporter: 'line',
  use: { channel: 'chrome', baseURL: 'http://127.0.0.1:5199/copy_my_env/' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 5199 --strictPort --base /copy_my_env/',
    url: 'http://127.0.0.1:5199/copy_my_env/',
  },
})
