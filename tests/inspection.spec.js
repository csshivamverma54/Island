import { test, expect } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'

test('Picking, inspection history and keyboard discovery', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/about')
  await page.locator('#art[data-ready=true]').waitFor()
  await page.keyboard.press('f')
  const b = page.getByRole('button', { name: 'Profile', exact: true })
  const bounds = await b.boundingBox()
  await page.keyboard.press('f')
  await page.mouse.click(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  )
  await expect(page.locator('.inspect')).toContainText('Mumbai')
  await page.goBack()
  await expect(page.locator('.inspect')).toBeHidden()
  await page.goForward()
  await expect(page.locator('.inspect')).toContainText('Mumbai')
  await page.keyboard.press('Escape')
  await expect(page.locator('.inspect')).toBeHidden()
  await page.locator('.objects').click()
  await page.locator('[data-record="1"]').click()
  await expect(page.locator('.inspect')).toContainText('accessible')
})
test('PDF bytes, viewer and download', async ({ page }) => {
  await page.goto('/resume')
  const download = page.waitForEvent('download')
  await page.locator('a[download]').click()
  const file = await download
  expect(
    (await readFile(await file.path())).equals(
      await readFile('public/Shivam_Verma_ATS_Resume.pdf'),
    ),
  ).toBe(true)
  await page.locator('.objects').click()
  await page.locator('[data-record="0"]').click()
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    '/Shivam_Verma_ATS_Resume.pdf',
  )
})
test('Low graphics room measurements', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.addInitScript(() =>
    localStorage.setItem('island-v1', JSON.stringify({ quality: 0 })),
  )
  const report = []
  for (const path of [
    'about',
    'projects',
    'featured',
    'innovation',
    'playground',
    'education',
    'contact',
  ]) {
    await page.goto('/' + path + '?debug')
    await page.locator('#art[data-ready=true]').waitFor()
    report.push(
      await page.evaluate(async () => {
        const c = document.querySelector('#art canvas'),
          metrics = () => JSON.parse(c.dataset.metrics)
        const first = metrics(),
          start = performance.now()
        while (performance.now() - start < 1600)
          await new Promise(requestAnimationFrame)
        const last = metrics(),
          ms = performance.now() - start
        return {
          path: location.pathname,
          ua: navigator.userAgent,
          ms,
          ...last,
          renderFPS: ((last.frames - first.frames) * 1000) / ms,
          transfer: performance
            .getEntriesByType('resource')
            .reduce((sum, e) => sum + e.transferSize, 0),
        }
      }),
    )
  }
  await writeFile(
    'test-results/rooms-performance.json',
    JSON.stringify(report, null, 2),
  )
})
test('Touch select and gesture playback, chamber data, narrow landscape', async ({
  browser,
}) => {
  const ctx = await browser.newContext({
    hasTouch: true,
    viewport: { width: 360, height: 800 },
    reducedMotion: 'reduce',
    baseURL: 'http://127.0.0.1:' + (process.env.ISLAND_PORT || 4291),
  })
  const page = await ctx.newPage()
  await page.goto('/projects/gesturebridge')
  await page.locator('#art[data-ready=true]').waitFor()
  await page.locator('.objects').tap()
  await page.locator('[data-record="0"]').tap()
  await page.locator('#play').tap()
  await expect(page.locator('output')).not.toHaveText('0.23')
  await page.locator('#play').tap()
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('.return')).toBeInViewport()
  await page.goto('/playground?demo=0')
  await page.locator('[name=bias]').press('End')
  await expect(page.locator('strong')).toHaveText('Sigmoid output 0.9526')
  await page.goto('/projects/student-score-prediction?demo=1')
  await page.locator('[name=papers]').press('End')
  await expect(page.locator('#prediction')).toContainText('68.00')
  await ctx.close()
})
