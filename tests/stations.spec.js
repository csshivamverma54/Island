import { test, expect } from '@playwright/test'
import { sites } from '../src/geo.ts'
import { existsSync } from 'node:fs'
const routes = [
  ...sites.map((s) => s.path),
  '/projects/student-score-prediction',
  '/map',
  '/menu',
  '/settings',
  '/quick',
]
let errors
test.beforeEach(({ page }) => {
  errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [1280, 720],
  [768, 1024],
  [1920, 1080],
]) {
  test('Station walk-through ' + width, async ({ page }) => {
    test.setTimeout(180000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const route of routes) {
      await test.step(route, async () => {
        await page.goto(route + '/')
        await expect(page.locator('h1')).toBeVisible()
        const scene =
          route === '/quick'
            ? '.postcard'
            : route === '/map'
              ? '.chart canvas'
              : '#art[data-ready=true] canvas'
        await expect(page.locator(scene)).toBeVisible()
        await expect(page.locator('.return')).toBeInViewport()
        await expect(page.locator('[role=alert]')).toHaveCount(0)
        if (await page.locator('#experiment').count())
          await page.locator('#experiment input').waitFor()
        await page.evaluate(() => document.fonts.ready)
        await page.screenshot({
          fullPage: true,
          path:
            'test-results/stations/' +
            width +
            '/' +
            route.slice(1).replace('/', '-') +
            '.jpg',
          quality: 82,
        })
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          route,
        ).toBeLessThanOrEqual(0)
        if (width === 1440 && !['/map', '/quick'].includes(route)) {
          const shot = async (name) =>
            page.screenshot({
              path:
                'test-results/angles/' +
                name +
                '-' +
                route.slice(1).replace('/', '-') +
                '.jpg',
              quality: 76,
            })
          await page.keyboard.press('h')
          await shot('clean')
          await page.mouse.move(720, 460)
          await page.mouse.down()
          await page.mouse.move(614, 475, { steps: 3 })
          await page.mouse.up()
          await shot('left')
          await page.mouse.down()
          await page.mouse.move(823, 443, { steps: 4 })
          await page.mouse.up()
          await shot('right')
          await page.keyboard.press('h')
        }
        const links = await page
          .locator('a[href^="/"]')
          .evaluateAll((links) => links.map((a) => a.pathname))
        for (const url of links)
          expect(
            existsSync(
              'dist' + url + (url.endsWith('.pdf') ? '' : '/index.html'),
            ),
            url,
          ).toBeTruthy()
        const detail = page.locator('.objects')
        if (await detail.count()) {
          await detail.click({ timeout: 4000 })
          await expect(page.locator('.drawer')).toBeVisible()
          await page.keyboard.press('Escape')
          await expect(page.locator('.drawer')).not.toBeVisible()
        }
        await page.locator('.return').click()
        await expect(page).toHaveURL(/\/island$/)
        await page.goBack()
        await expect(page.locator('h1')).toBeVisible()
        await page.goForward()
        await expect(page).toHaveURL(/\/island$/)
      })
    }
  })
}
test('Travel via every landmark and all directory links', async ({ page }) => {
  test.setTimeout(120000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/island?debug')
  await page.waitForFunction(() => window.island)
  for (const [i, site] of sites.entries()) {
    await page.keyboard.press('m')
    await page.locator('.chart button').nth(i).click()
    await expect(page).toHaveURL(new RegExp(site.path + '$'))
    await page.reload()
    await expect(page.locator('h1')).toBeVisible()
    await page.locator('.objects').click()
    await page.locator('.drawer [href="/menu"]').click()
    await page.locator('.objects').click()
    await page.locator('.drawer .destination').nth(i).click()
    await expect(page).toHaveURL(new RegExp(site.path + '$'))
  }
})
test('Contact validation, mail handoff, duplicate guard and typing M', async ({
  page,
}) => {
  await page.goto('/contact')
  await page.locator('.objects').click()
  await page.locator('[data-record="2"]').click()
  await page.evaluate(() => {
    window.drafts = []
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="mailto:"]')
      if (a) {
        e.preventDefault()
        window.drafts.push(a.href)
      }
    })
  })
  const submit = page.locator('form button[type=submit]')
  await submit.click()
  await expect(page.locator('form [role=alert]')).toHaveText('Enter your name.')
  await page.fill('[name=sender]', 'Visitor')
  await page.fill('[name=email]', 'bad')
  await submit.click()
  await expect(page.locator('form [role=alert]')).toContainText('valid email')
  await page.fill('[name=email]', 'visitor@example.com')
  await page.locator('textarea').pressSequentially('Message & hello?')
  await submit.click()
  await expect(page.locator('form [role=status]')).toContainText('Draft ready')
  await expect(submit).toBeDisabled()
  const drafts = await page.evaluate(() => window.drafts)
  expect(drafts).toHaveLength(1)
  expect(decodeURIComponent(drafts[0])).toContain('Message & hello?')
  expect(drafts[0]).toContain('csshivamverma54@gmail.com')
})
test('Room recovery without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const old = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (key, ...args) {
      return key === 'webgl2' ? null : old.call(this, key, ...args)
    }
  })
  await page.goto('/projects')
  await expect(page.locator('#art [role=alert]')).toBeVisible()
  await page.locator('[data-record]').first().click()
  await expect(page.locator('.inspect')).toContainText('MediaPipe')
})
