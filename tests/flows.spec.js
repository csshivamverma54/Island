import { test, expect } from '@playwright/test'
import { base, ground, sites, blocked, doors, roads } from '../src/geo.ts'
let errors
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))
const position = (page) =>
  page.evaluate(
    () => JSON.parse(document.querySelector('#world').dataset.view).pos,
  )
async function load(page) {
  await page.goto('/island?debug=1')
  await page.waitForFunction(() => window.island)
}
test('Terrain, building collision and arrivals', () => {
  expect(blocked(190, 180)).toBe(true)
  for (let [i, s] of sites.entries()) {
    expect(blocked(s.x, s.z)).toBe(true)
    expect(blocked(...doors[i]), s.name).toBe(false)
    expect(Math.abs(ground(...doors[i]) - s.y), s.name).toBeLessThan(5)
  }
  for (let [[x, z], [u, v]] of roads) {
    let y = ground(x, z)
    for (let i = 1; i <= 160; i++) {
      let a = x + ((u - x) * i) / 160,
        b = z + ((v - z) * i) / 160
      if (blocked(a, b) || Math.abs(y - ground(a, b)) > 0.44)
        throw Error('Blocked trail ' + [a, b])
      y = ground(a, b)
    }
  }
  for (let z = 56; z < 79; z += 0.2) expect(blocked(5, z)).toBe(false)
})
test('Overview, zoom, physical landmark, history and walking', async ({
  page,
}) => {
  await load(page)
  let scene = page.locator('#world'),
    start = await position(page)
  await page.mouse.move(640, 360)
  await page.mouse.wheel(0, -240)
  await expect
    .poll(async () => (await position(page))[2])
    .toBeLessThan(start[2] - 10)
  await page.mouse.down()
  await page.mouse.move(215, 339, { steps: 10 })
  await page.mouse.up()
  await expect.poll(async () => (await position(page))[2]).toBeLessThan(0)
  await page.evaluate(() => island.orbit(0.045, 0.216, 218))
  await expect.poll(async () => (await position(page))[2]).toBeGreaterThan(210)
  await page.mouse.move(680, 355)
  await expect(page.locator('#hint')).toContainText('headquarters', {
    timeout: 2000,
  })
  await page.mouse.click(680, 355)
  await expect(page).toHaveURL(/about/)
  await page.goBack()
  await expect(scene).toBeVisible()
  expect((await position(page))[2]).toBeGreaterThan(210)
  await page.goForward()
  await expect(page).toHaveURL(/about/)
  await page.getByText('Return to island', { exact: false }).click()
  await page.locator('#Mode').click()
  await page.getByText('Third person', { exact: true }).click()
  await page.keyboard.down('w')
  await page.waitForFunction(() => settings.position[1] < 66)
  await page.keyboard.up('w')
  await page.keyboard.press('Space')
  await page.locator('#Mode').click()
  await page.getByText('First person', { exact: true }).click()
  await page.keyboard.press('m')
  await page.locator('[data-walk="1"]').click()
  await expect(page.locator('#hint')).toContainText('observatory')
  await page.keyboard.press('e')
  await expect(page).toHaveURL(/projects/)
})
test('Direct navigation and all experiments', async ({ page }) => {
  for (let route of [
    ...sites.map((s) => s.path),
    '/playground?demo=0',
    '/quick',
    '/settings',
    '/projects/student-score-prediction',
    '/menu',
    '/map',
  ]) {
    await page.goto(route)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page).toHaveTitle(/Shivam Verma/)
    if (
      route.includes('projects/') ||
      route === '/data-science' ||
      route === '/playground?demo=0'
    ) {
      if (!route.includes('?demo=')) {
        await page.locator('.objects').click()
        await page.locator('[data-record="0"]').click()
      }
      let select = page.locator('#experiment select').first()
      await select.waitFor()
      let count = await select.locator('option').count()
      if (route === '/playground?demo=0') expect(count).toBe(9)
      for (let i = 0; i < count; i++) {
        await select.selectOption({ index: i })
        let value = page.locator('output'),
          start = await value.innerText()
        let text = await page.locator('strong').innerText()
        await page.locator('#experiment input').first().press('End')
        await expect(value).not.toHaveText(start)
        if (
          !text.includes('landmarks') &&
          !text.includes('36 students') &&
          !text.includes('Cluster')
        )
          await expect(page.locator('strong')).not.toHaveText(text)
        await page.getByText('Reset', { exact: true }).click()
        await expect(value).toHaveText(start)
      }
    }
  }
})
test('Settings, muted start, rain, night, persistence and map travel', async ({
  page,
}) => {
  await load(page)
  await page.getByLabel('Enable sound').click()
  await page.getByLabel('Mute sound').click()
  await page.locator('#Settings').click()
  await page.locator('.objects').click()
  await page.locator('[data-record="0"]').click()
  await page.selectOption('#weather', '3')
  await page.selectOption('#hour', '5')
  await page.selectOption('#quality', '0')
  await page.check('#reduce')
  await page.reload()
  await expect(page.locator('#weather')).toHaveValue('3')
  await expect(page.locator('#hour')).toHaveValue('5')
  await expect(page.locator('#quality')).toHaveValue('0')
  await page.goto('/?debug=1')
  await page.waitForFunction(() => window.island)
  await expect(page.locator('#skip')).toHaveCount(0)
  await expect(page.locator('.stamp')).toContainText('Night')
  await page.getByText('Explore the Island').click()
  await page.getByLabel('Communication lighthouse').click()
  await expect(page).toHaveURL(/contact/)
})
test('Quick Portfolio without GPU and WebGL failure recovery', async ({
  page,
}) => {
  let files = []
  page.on('request', (r) => files.push(r.url()))
  await page.goto('/quick')
  await expect(page.locator('h1')).toHaveText('Shivam Verma')
  expect(files.some((f) => /\.glb|\.hdr|engine-|campus-/.test(f))).toBe(false)
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (id, ...a) {
      return id === 'webgl2' ? null : orig.call(this, id, ...a)
    }
  })
  await page.goto('/')
  await expect(page).toHaveURL(/quick/)
  await expect(page.locator('[role=alert]')).toBeVisible()
})
test('Mobile pinch and map', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    baseURL: 'http://127.0.0.1:' + (process.env.ISLAND_PORT || 4291),
    reducedMotion: 'reduce',
  })
  let page = await context.newPage()
  await load(page)
  let z = (await position(page))[2]
  const client = await context.newCDPSession(page)
  for (let i = 0; i <= 5; i++)
    await client.send('Input.dispatchTouchEvent', {
      type: i === 0 ? 'touchStart' : 'touchMove',
      touchPoints: [
        { x: 148 - i * 13, y: 410, id: 1 },
        { x: 230 + i * 13, y: 410, id: 2 },
      ],
    })
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect.poll(async () => (await position(page))[2]).toBeLessThan(z - 20)
  await page.locator('#Map').tap()
  await page.locator('[data-walk="2"]').tap()
  await expect(page.locator('#stick')).toBeVisible()
  await context.close()
})
