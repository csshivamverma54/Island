import { defineConfig } from '@playwright/test'
export default defineConfig({
  workers: 1,
  timeout: 60000,
  expect: { timeout: 15000 },
  use: {
    baseURL: 'http://127.0.0.1:' + (process.env.ISLAND_PORT || 4291),
    channel: 'chrome',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  globalSetup: './tests/server.js',
})
