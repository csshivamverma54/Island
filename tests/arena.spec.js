import { test, expect } from '@playwright/test'
import { writeFileSync } from 'node:fs'
const games = [
  'train-mochi',
  'human-vs-ai',
  'evolution',
  'drawing',
  'racing',
  'swarm',
]
let errors = []
test.beforeEach(async ({ page: p }) => {
  errors = []
  p.on('pageerror', (e) => {
    if (errors.length < 2) {
      console.error(e)
      errors.push(e.message)
    }
  })
  p.on('console', (m) => {
    if (m.type() === 'warning' && m.text().includes('Error'))
      console.log(m.text().slice(0, 160))
  })
  test.setTimeout(160000)
})
test.afterEach(() => expect(errors).toEqual([]))
async function shot(p, n) {
  await p.waitForTimeout(560)
  await p.screenshot({
    path:
      (process.env.ARENA_SHOTS ? 'docs/arena/' : 'test-results/') + n + '.jpg',
    quality: 90,
  })
}
const game = async (p, i) => {
  await p.goto('/arena/' + games[i] + '?debug')
  await p.locator('.game[data-ready]').waitFor({ timeout: 8000 })
}
const click = (p, k) =>
  p.locator('[data-do="' + k + '"]').click({ timeout: 4500 })
const pick = (p, k, v) =>
  p
    .locator('select[data-do="' + k + '"]')
    .selectOption(String(v), { timeout: 4000 })
test('foundry and underground', async ({ page: p }) => {
  for (const id of [
    'innovation',
    'innovation/research',
    'innovation/experiments',
    'innovation/ideas',
    'innovation/failures',
    'innovation/prototypes',
    'arena',
  ]) {
    await p.goto('/' + id)
    await p.locator('#art[data-ready=true]').waitFor({ timeout: 9000 })
    if (id.endsWith('experiments')) {
      await p.locator('#topic').selectOption({ index: 1 })
      await p.locator('.mechanism button').nth(2).click()
    }
    await shot(p, id.split('/').at(-1))
  }
})
test('games desktop', async ({ page: p }) => {
  for (const [i, id] of games.entries()) {
    await game(p, i)
    await shot(p, id)
    await click(p, 'help')
    await click(p, 'level2')
    await expect(p.locator('#code')).not.toBeEmpty()
    await p.locator('.manual .shut').click()
    await click(p, 'pause')
    await click(p, 'restart')
  }
  await click(p, 'awards')
  await expect(p.locator('.manual')).toContainText('★ Arena explorer')
})
test('mobile touch controls', async ({ browser }) => {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await p.addInitScript(() =>
    localStorage.setItem('island-v1', '{"quality":0}'),
  )
  for (let i = 0; i < 6; i++) {
    await game(p, i)
    await shot(p, 'mobile-' + games[i])
    await p.locator('.board').tap({ position: { x: 180, y: 388 } })
    await p.locator('[data-do=pause]').tap()
    await expect(p.locator('.game')).toHaveClass(/paused/)
  }
  await p.close()
})
test('train save replay and race', async ({ page: p }) => {
  await game(p, 0)
  await click(p, 'edit')
  await pick(p, 'Size', 0)
  await click(p, 'done')
  await click(p, 'fast')
  await expect(p.locator('.stats')).toContainText('300')
  await click(p, 'more')
  await pick(p, 'Floor', 1)
  await click(p, 'save')
  await shot(p, 'heat')
  await click(p, 'more')
  await click(p, 'replay')
  await expect(p.locator('.stats')).toContainText('Replay')
  await click(p, 'restart')
  await click(p, 'more')
  await click(p, 'load')
  await expect(p.locator('.stats')).toContainText('300')
  await click(p, 'race')
  await expect(p.locator('.stats')).toContainText('Start in')
  await shot(p, 'maze-race')
})
test('drivers and colony', async ({ page: p }) => {
  await game(p, 4)
  await click(p, 'evolve')
  await expect(p.locator('.stats')).toContainText('Gen 15')
  await shot(p, 'population')
  await pick(p, 'Mode', 1)
  await expect(p.locator('.stats')).toContainText('Start in')
  await pick(p, 'Camera', 1)
  await shot(p, 'follow')
  await pick(p, 'Circuit', 3)
  await click(p, 'build')
  await game(p, 5)
  await pick(p, 'Simulation', 1)
  await click(p, 'plus')
  await pick(p, 'Overlay', 3)
  await shot(p, 'trails')
  await pick(p, 'Simulation', 2)
  await click(p, 'scatter')
})
test('ink gameplay', async ({ page: p }) => {
  await game(p, 3)
  const r = await p.locator('.scanner canvas').first().boundingBox()
  await p.mouse.move(r.x + 0.3 * r.width, r.y + 0.34 * r.height)
  await p.mouse.down()
  for (let [x, y] of [
    [0.53, 0.18],
    [0.53, 0.88],
  ])
    await p.mouse.move(r.x + x * r.width, r.y + y * r.width, { steps: 8 })
  await p.mouse.up()
  await expect(p.locator('output')).toContainText('%')
  await shot(p, 'ink')
  await pick(p, 'Mode', 3)
  await p.locator('.scanner canvas').first().click()
  await click(p, 'teach')
  await expect(p.locator('.stats')).toContainText('1')
})
test('entrance, physical doors, history and strategy', async ({ page: p }) => {
  await p.goto('/island?debug')
  await p.waitForFunction(() => window.island)
  await p.locator('#Mode').click()
  await p.getByText('First person', { exact: true }).click()
  await p.evaluate(() => island.walkTo(-6, 3.9, 0, 0.055))
  await shot(p, 'entrance')
  await p.goto('/playground')
  await p.locator('#art[data-ready=true]').waitFor()
  await expect(p).toHaveURL(/arena/)
  await p.locator('.objects').click()
  await p.locator('[data-record="1"]').click()
  await p.locator('.game[data-ready]').waitFor({ timeout: 5000 })
  await p.keyboard.press('Enter')
  await expect(p.locator('.stats')).toContainText('Your move')
  await expect(p.locator('.tipline')).toContainText('Red chose')
  await shot(p, 'match')
  await click(p, 'why')
  await expect(p.locator('.pages')).toContainText('positions examined')
  await p.locator('.manual .shut').click()
  for (const [i, name] of [
    [1, 'Four in a row'],
    [2, 'Maze race'],
    [3, 'Memory pairs'],
  ]) {
    await pick(p, 'Match', i)
    await expect(p.locator('.stats')).toContainText(
      i === 2 ? 'Start in' : name,
      { timeout: 5200 },
    )
    if (i !== 2) await p.locator('.board').click()
    await shot(p, 'strategy-' + i)
  }
  await p.locator('.exit').click()
  await expect(p.locator('.objects')).toBeVisible()
  await p.goBack()
  await expect(p.locator('.game')).toBeVisible()
})
test('render sampling, game footage and narrow orientation', async ({
  page: p,
}) => {
  const report = []
  await p.goto('/quick')
  for (const quality of [0, 2]) {
    await p.evaluate(
      (q) => localStorage.setItem('island-v1', JSON.stringify({ quality: q })),
      quality,
    )
    for (let i of quality === 0 ? [0, 1, 2, 3, 4, 5] : [0, 4]) {
      await game(p, i)
      if (i === 0) await click(p, 'play')
      if (i === 2) {
        await pick(p, 'Speed', 2)
        await pick(p, 'Habitat', 2)
      }
      await p.waitForTimeout(650)
      if (i === 0 || i === 2)
        await shot(p, (quality ? 'high-' : 'low-') + games[i])
      const data = await p.evaluate(async () => {
        const canvas = document.querySelector('.board>canvas'),
          metrics = () => JSON.parse(canvas.dataset.metrics)
        const start = performance.now(),
          a = metrics()
        while (performance.now() - start < 1850)
          await new Promise(requestAnimationFrame)
        const ms = performance.now() - start,
          last = metrics()
        return {
          ms: Math.round(ms),
          fps: +(((last.frames - a.frames) * 1000) / ms).toFixed(1),
          calls: last.calls,
          triangles: last.triangles,
          chrome: navigator.userAgent,
        }
      })
      report.push({ id: games[i], quality, ...data })
      if (process.env.ARENA_SHOTS && quality === 0 && [0, 4, 5].includes(i)) {
        const bytes = await p.evaluate(async () => {
          const stream = document
            .querySelector('.board>canvas')
            .captureStream(24)
          const rec = new MediaRecorder(stream, {
              mimeType: 'video/webm;codecs=vp8',
              videoBitsPerSecond: 1500000,
            }),
            blocks = []
          rec.ondataavailable = (e) => blocks.push(e.data)
          const done = new Promise((res) => (rec.onstop = res))
          rec.start()
          await new Promise((r) => setTimeout(r, 5200))
          rec.stop()
          await done
          stream.getTracks().forEach((t) => t.stop())
          return Array.from(
            new Uint8Array(await new Blob(blocks).arrayBuffer()),
          )
        })
        expect(bytes.length).toBeGreaterThan(4000)
        writeFileSync('docs/arena/' + games[i] + '.webm', Buffer.from(bytes))
      }
    }
  }
  writeFileSync(
    (process.env.ARENA_SHOTS ? 'docs/arena/' : 'test-results/') +
      'performance.json',
    JSON.stringify(report, null, 2),
  )
  await p.setViewportSize({ width: 844, height: 390 })
  await shot(p, 'landscape')
})
