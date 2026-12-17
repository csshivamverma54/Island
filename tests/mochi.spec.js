import { test, expect } from '@playwright/test'
import { blocked, ground } from '../src/geo.ts'
import { catalog, projectFor } from '../src/catalog.ts'
import { assistant } from '../src/companion/knowledge.ts'
import { stateMachine } from '../src/companion/state.js'
let errors = []
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 120))
  })
  await page.addInitScript(() =>
    localStorage.setItem('island-v1', JSON.stringify({ quality: 2 })),
  )
  await page.setViewportSize({ width: 1440, height: 900 })
})
test.afterEach(() => expect(errors).toEqual([]))
const shot = async (p, n) =>
  p.screenshot({ path: 'test-results/mochi/' + n + '.jpg', quality: 91 })
async function ready(p, url) {
  await p.goto(url)
  await p
    .locator(
      url.startsWith('/island') ? '#world[data-view]' : '#art[data-ready=true]',
    )
    .waitFor({ timeout: 10000 })
  await p.locator('#robot[data-emotion]').waitFor({ timeout: 7000 })
}
const click = (p, name) =>
  p
    .locator('#companion')
    .getByRole('button', { name, exact: true })
    .click({ timeout: 4000 })
async function menu(p, name) {
  await p.locator('#robot').click({ timeout: 4000, force: true })
  await click(p, name)
}
test('Mochi studio and poses', async ({ page: p }) => {
  await ready(p, '/about')
  await menu(p, 'Meet Mochi')
  for (const [n, angle, emotion] of [
    ['front', 0, 'normal'],
    ['side', 90, 'normal'],
    ['rear', 180, 'normal'],
    ['close', -25, 'curious'],
    ['happy', 0, 'happy'],
    ['thinking', 20, 'thinking'],
    ['sleeping', -12, 'sleeping'],
    ['wave', 5, 'wave'],
  ]) {
    await p.locator('#turn').evaluate((el, v) => {
      el.value = v
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }, angle)
    await p.locator('#emotion').selectOption(emotion)
    await p.waitForTimeout(250)
    await shot(p, n)
  }
  for (const [n, url] of [
    ['glasses', '/education'],
    ['goggles', '/innovation'],
    ['wrench', '/skills'],
  ]) {
    await ready(p, url)
    await menu(p, 'Meet Mochi')
    await p.waitForTimeout(350)
    await shot(p, n)
  }
})
test('New rooms, alternate configuration and migrated links', async ({
  page: p,
}) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  for (const [n, url] of Object.entries({
    featured: '/featured',
    innovation: '/innovation',
    architecture: '/featured?exhibit=2',
    chamber: '/innovation/experiments',
    failure: '/innovation/failures',
    preview: '/featured?exhibit=1',
  })) {
    await ready(p, url)
    await p.waitForTimeout(630)
    await shot(p, n)
    if (n === 'chamber') {
      await p.locator('.mechanism button').nth(2).click()
      await expect(p.locator('#stage')).toContainText('2 /')
    }
    if (n === 'architecture') {
      await p.locator('#level').click()
      await p.locator('[data-step="3"]').click()
      await expect(p.locator('#detail')).toContainText('PyTorch')
      await p.locator('#runflow').click()
      await expect(p.locator('[data-step="1"]')).toHaveAttribute(
        'aria-pressed',
        'true',
      )
    }
  }
  await p.locator('.gallery button').nth(1).click()
  await expect(p.locator('.gallery img')).toHaveAttribute('src', /mobile/)
  await p.locator('.gallery button').nth(2).click()
  await expect(p.locator('.gallery img')).toHaveClass('zoomed')
  await p.locator('.gallery button').nth(2).click()
  await p.locator('.gallery button').nth(0).click()
  await p.locator('.gallery button').nth(3).click()
  await p.waitForTimeout(410)
  await shot(p, 'showcase')
  expect(projectFor(catalog[1].id).name).toContain('Student')
  await ready(p, '/featured/student-score-prediction?exhibit=4')
  await expect(p.locator('.inspect')).toContainText('0.9869')
  await ready(p, '/projects')
  await expect(p.locator('.drawer')).toContainText('GestureBridge')
  await ready(p, '/data-science?demo=8')
  await expect(p.locator('.inspect')).toContainText('Netflix')
  await ready(p, '/data-science')
  await expect(p).toHaveURL(/innovation/)
  for (const slug of [
    'publications',
    'ideas',
    'camera-lock',
    'prototypes',
    'research',
    'signal-bench',
  ]) {
    await ready(p, '/innovation/' + slug)
    await expect(p.locator('.inspect')).toBeVisible()
  }
})
test('Arrival, exteriors and physical follow', async ({ page: p }) => {
  await ready(p, '/island?debug')
  await p.locator('#bubble').waitFor({ timeout: 7000 })
  await shot(p, 'island')
  await click(p, 'Dismiss message')
  for (const [id, n] of [
    [2, 'pavilion-outside'],
    [3, 'foundry-outside'],
  ]) {
    await p.evaluate((i) => island.frame(i), id)
    await p.waitForTimeout(1360)
    await shot(p, n)
  }
  await p.locator('#Mode').click()
  await p.getByText('Third person', { exact: true }).click()
  await p.locator('[data-flight=following]').waitFor({ timeout: 6000 })
  await p.keyboard.down('w')
  for (let i = 0; i < 3; i++) {
    await p.waitForTimeout(290)
    const [x, y, z] = JSON.parse(
      await p.locator('#robot').getAttribute('data-position'),
    )
    expect(blocked(x, z)).toBe(false)
    expect(y).toBeGreaterThan(ground(x, z))
    await shot(p, 'following' + i)
  }
  await p.keyboard.up('w')
  await p.keyboard.press('j')
  await expect(p.locator('#robot')).toHaveAttribute('data-flight', 'guide')
  await expect(p.locator('#robot canvas')).toBeVisible()
  await shot(p, 'after-walk')
})
test('Conversation, settings, mobile and navigation', async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await ready(p, '/featured')
  await menu(p, 'Talk to Mochi')
  async function send(s) {
    await p.locator('#question').fill(s)
    await p.locator('#question').press('Enter')
  }
  await p.context().setOffline(true)
  await send('Does he know Python?')
  await expect(p.locator('#answer')).toContainText('Python')
  await shot(p, 'conversation')
  await send('What is his salary?')
  await expect(p.locator('#answer')).toContainText('verified information')
  await p.context().setOffline(false)
  await send('Take me to his latest research')
  await expect(p).toHaveURL(/innovation/)
  await ready(p, '/innovation')
  await menu(p, 'Dismiss Mochi')
  await p.reload()
  await click(p, 'Restore Mochi')
  await click(p, 'Companion settings')
  await p.locator('[data-pref=auto]').check()
  await p.reload()
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('#robot[data-emotion]').waitFor()
  await menu(p, 'Companion settings')
  await expect(p.locator('[data-pref=auto]')).toBeChecked()
  await click(p, 'Menu')
  await click(p, 'Give me a tour')
  await click(p, 'Quick recruiter')
  await expect(p).toHaveURL(/about/)
  await click(p, 'Pause')
  await click(p, 'Next')
  await expect(p).toHaveURL(/featured/)
  await p.waitForTimeout(700)
  await shot(p, 'mobile-tour')
  await click(p, 'Previous')
  await click(p, 'Continue')
  await p.locator('.return').click()
  await expect(p.locator('#itinerary')).toContainText('Paused')
  await click(p, 'Return to start')
  await expect(p).toHaveURL(/innovation/)
  await p.waitForTimeout(900)
  await shot(p, 'mobile')
})
test('Tours, idle time and provider safety', async ({ page: p }) => {
  const brain = assistant({
    initialize: async () => {},
    isAvailable: async () => true,
    choose: async () => 'javascript:alert(1)',
  })
  expect((await brain('show me gesturbridge', '/')).path).toBe('/featured')
  expect((await brain('how does it work', '/')).answer).toContain('Camera')
  expect((await brain('open unknown destination xyz', '/')).id).toBe('unknown')
  const machine = stateMachine()
  for (const [n, m] of [
    [46, 'sleepy'],
    [91, 'sleeping'],
  ])
    expect(
      machine.read(performance.now() + n * 1000, true, false, false, false)
        .mood,
    ).toBe(m)
  machine.wake()
  expect(machine.read(performance.now(), true, false, false, false).mood).toBe(
    'normal',
  )
  await ready(p, '/island?debug')
  await menu(p, 'Give me a tour')
  await click(p, 'Complete island')
  await p.waitForURL(/about/)
  await p.waitForTimeout(850)
  await shot(p, 'guiding')
  await click(p, 'End tour')
  for (const name of ['Technical', 'Research']) {
    await menu(p, 'Give me a tour')
    await click(p, name)
    await expect(p.locator('.inspect')).toBeVisible()
    await click(p, 'Next')
    await click(p, 'End tour')
  }
})
test('Touch Mochi and inspect the physical stage', async ({ browser }) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
    baseURL: 'http://127.0.0.1:' + (process.env.ISLAND_PORT || 4291),
  })
  const p = await context.newPage()
  await ready(p, '/featured')
  await p.locator('#robot').tap()
  await expect(p.locator('#robot')).toHaveAttribute('data-emotion', 'happy')
  await click(p, 'Close Mochi')
  await p.locator('.discover').tap()
  const pin = p.locator('.pin').filter({ hasText: 'GestureBridge' })
  const pos = await pin.boundingBox()
  await p.locator('.discover').tap()
  await p.touchscreen.tap(pos.x + pos.width / 2, pos.y + pos.height / 2)
  await expect(p.locator('.inspect')).toContainText('MediaPipe')
  await p.setViewportSize({ width: 844, height: 390 })
  await p.locator('#robot').tap()
  await expect(p.locator('#dialogue')).toBeInViewport()
  await context.close()
})
