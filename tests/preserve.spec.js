import { test, expect } from '@playwright/test'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const folder = 'docs/preservation'
const protectedFiles = [
  'index.html',
  'src/style.css',
  'src/style-extra.css',
  'src/geo.ts',
  ...['engine', 'environment', 'campus', 'controls', 'foliage', 'life'].map(
    (f) => 'src/world/' + f + '.js',
  ),
]
test('Approved island geometry, materials and fixed camera pixels', async ({
  page,
}) => {
  await mkdir(folder, { recursive: true })
  const record = process.env.ISLAND_RECORD === '1'
  const hashes = {}
  for (const f of protectedFiles)
    hashes[f] = createHash('sha256')
      .update((await readFile(f, 'utf8')).replaceAll('\r', ''))
      .digest('hex')
  if (record)
    await writeFile(
      'test-results/candidate-hashes.json',
      JSON.stringify(hashes, null, 2),
    )
  else
    expect(hashes).toEqual({
      ...JSON.parse(await readFile(folder + '/protected.json')),
      ...JSON.parse(await readFile(folder + '/integrations.json')),
    })
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/island?debug')
  await page.waitForFunction(() => window.island)
  await page.keyboard.press('h')
  for (const [name, a, b, d] of [
    ['front', 0.045, 0.216, 218],
    ['rear', 3.14, 0.34, 214],
    ['coast', -0.64, 0.23, 164],
  ]) {
    await page.evaluate(
      ([a, b, d]) => {
        window.settings.quality = 1
        window.island.orbit(a, b, d)
      },
      [a, b, d],
    )
    await page.evaluate(
      () =>
        new Promise((ok) =>
          requestAnimationFrame(() => requestAnimationFrame(ok)),
        ),
    )
    const file = folder + '/' + name
    const img = await page.screenshot({
      path: 'test-results/' + name + '-after.png',
    })
    if (!record) {
      const diff = await page.evaluate(
        async (src) => {
          const c = document.createElement('canvas'),
            g = c.getContext('2d')
          c.width = 1280
          c.height = 720
          const pixels = async (data) => {
            const image = new Image()
            image.src = 'data:image/png;base64,' + data
            await image.decode()
            g.drawImage(image, 0, 0)
            return g.getImageData(0, 0, c.width, c.height).data
          }
          const a = await pixels(src[0]),
            b = await pixels(src[1])
          let sum = 0
          for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i])
          return sum / a.length
        },
        [
          (await readFile(file + '-before.png')).toString('base64'),
          img.toString('base64'),
        ],
      )
      console.log(name, diff)
      expect(diff).toBeLessThan(1)
    }
  }
})
