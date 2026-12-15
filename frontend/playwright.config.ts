import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  timeout: 60000,
  expect: { timeout: 8000 },
  use: {
    baseURL: 'http://localhost:3000',
    viewport: { width: 1366, height: 850 },
    locale: 'ru-RU',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
})
