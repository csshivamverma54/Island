import { test, expect } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
test('World views and frame timing', async ({ page }) => {
  let errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await mkdir('test-results/world-views', { recursive: true })
  const snap = async (name) => {
    await page.evaluate(
      () =>
        new Promise((ok) =>
          requestAnimationFrame(() => requestAnimationFrame(() => ok())),
        ),
    )
    await page.screenshot({ path: 'test-results/world-views/' + name + '.jpg', quality: 86 })
  }
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/?debug=1')
  await page.waitForFunction(() => window.island)
  await snap('entry')
  await page.locator('#skip').click()
  await snap('front')
  await page.evaluate(() => {
    window.settings.quality = 0
  })
  await page.waitForFunction(
    () => JSON.parse(document.querySelector('canvas').dataset.view).q === 0,
  )
  let perf = await page.evaluate(async () => {
    let frame = () => new Promise((r) => requestAnimationFrame(r)),
      start = await frame(),
      now = start,
      n = 0
    while (now - start < 3800) {
      now = await frame()
      n++
    }
    const gl = world.getContext('webgl2'),
      ext = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      renderer: ext
        ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        : 'Unavailable',
      ua: navigator.userAgent,
      frames: n,
      ms: now - start,
      fps: (n * 1000) / (now - start),
      width: world.width,
      height: world.height,
      ...JSON.parse(world.dataset.view),
    }
  })
  console.log(perf)
  await writeFile(
    'test-results/world-timing.json',
    JSON.stringify(perf, null, 2),
  )
  await page.evaluate(() => (window.settings.quality = 1))
  for (let [name, a, b, r] of [
    ['rear', Math.PI, 0.32, 212],
    ['left', -1.57, 0.34, 215],
    ['right', 1.57, 0.34, 215],
    ['top', 0, 1.55, 244],
    ['golden-hour', -0.48, 0.18, 196],
    ['night', 0, 0.29, 214],
    ['observatory', -0.52, 0.47, 132],
  ]) {
    await page.evaluate(
      ([name, a, b, r]) => {
        settings.hour = name === 'night' ? 5 : 3
        island.orbit(a, b, r)
      },
      [name, a, b, r],
    )
    await snap(name)
  }
  await page.evaluate(() => {
    settings.reduce = true
    island.frame(1)
  })
  await snap('observatory-exterior')
  await page.evaluate(() => {
    settings.reduce = false
    settings.mode = 1
    island.setMode(1)
    settings.finished()
    island.walkTo(5, 74, 0, -0.15)
  })
  await snap('third-person')
  await page.evaluate(() => {
    settings.quality = 2
  })
  for (let [name, x, z, a, b] of [
    ['ground', 5, 70, 0, 0],
    ['ocean', 5, 78, 2.4, -0.14],
    ['waterfall', -11, 26, -0.24, 0.31],
    ['forest', 27, 31, -1.05, 0.1],
  ]) {
    await page.evaluate(
      ([x, z, a, b]) => {
        settings.mode = 2
        island.setMode(2)
        settings.finished()
        island.walkTo(x, z, a, b)
      },
      [x, z, a, b],
    )
    await snap(name)
  }
  await page.evaluate(() => {
    settings.quality = 1
    settings.mode = 0
    island.setMode(0)
    settings.finished()
    island.orbit(0.045, 0.216, 218)
  })
  for (let [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [768, 1024],
    [390, 844],
    [360, 800],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await snap(width + 'x' + height)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
  }
  await page.setViewportSize({ width: 1366, height: 768 })
  for (let [url, name] of [
    ['/projects', 'observatory-interior'],
    ['/about', 'headquarters'],
    ['/playground', 'playground'],
    ['/projects/gesturebridge', 'vision'],
    ['/map', 'map'],
  ]) {
    await page.goto(url)
    if (url !== '/map')
      await page.locator('#art[data-ready=true] canvas').waitFor()
    await snap(name)
  }
  expect(errors).toEqual([])
})
