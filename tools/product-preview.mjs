// Capture only public screens of the owner's live project, in a fresh profile.
import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 810 },
  })
  const response = await p.goto('https://gesture-bridge.vercel.app/', {
    waitUntil: 'domcontentloaded',
  })
  if (!response.ok()) throw Error(String(response.status()))
  await p
    .getByText(/gesturebridge|gesture bridge/i)
    .first()
    .waitFor({ timeout: 12000 })
  await p.evaluate(() => document.fonts.ready)
  console.log((await p.locator('body').innerText()).slice(0, 600))
  for (let [name, width, height] of [
    ['desktop', 1440, 810],
    ['mobile', 390, 844],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(1500)
    await p.screenshot({ path: 'public/exhibit/' + name + '.jpg', quality: 90 })
  }
} finally {
  await browser.close()
}
