// Exercise a second catalog selection without changing the owner's source or production defaults.
import { createServer } from 'vite'
import { chromium, expect } from '@playwright/test'
const server = await createServer({
  server: { host: '127.0.0.1', port: 4399, strictPort: true },
  plugins: [
    {
      name: 'alternate-project',
      enforce: 'pre',
      transform(code, id) {
        if (id.replaceAll('\\', '/').endsWith('/src/catalog.ts'))
          return code.replace(
            /featuredProjectId: '[a-z-]+'/,
            "featuredProjectId: 'student-score-prediction'",
          )
      },
    },
  ],
})
await server.listen()
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({
    baseURL: 'http://127.0.0.1:4399',
    reducedMotion: 'reduce',
  })
  await page.goto('/featured?exhibit=4')
  await page.locator('#art[data-ready=true]').waitFor()
  await expect(page.locator('.inspect')).toContainText('0.9869')
  await page.goto('/featured')
  await expect(page.locator('#bubble')).toContainText(
    'Student Score Prediction',
  )
  await page.goto('/map')
  await expect(page.locator('#routes')).toContainText(
    'Student Score Prediction',
  )
  await page.goto('/projects')
  await expect(page.locator('.drawer')).toContainText('GestureBridge')
  console.log(
    'Alternate catalog, evidence station, introduction, map and project archive passed.',
  )
} finally {
  await browser?.close()
  await server.close()
}
