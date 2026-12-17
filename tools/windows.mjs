// Render exterior views offline. Only the capture browser receives the camera override.
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { mkdir } from 'node:fs/promises'
const views = {
  core: [10, 24, 18, 25, 9, 63],
  lab: [-23, 54, -15, 9, 23, 33],
  hand: [42, 14, 36, 70, 8, 55],
  data: [-21, 16, 23, -15, 14, 9],
  chip: [56, 25, -11, 76, 12, 12],
  book: [-73, 17, 7, -95, 9, 22],
  mission: [27, 42, -23, 8, 15, 20],
  signal: [78, 23, 12, 62, 9, 74],
  career: [14, 18, 34, 14, 7, 50],
  score: [-33, 23, 30, 2, 9, 40],
  settings: [5, 71, 144, 0, 14, 0],
  guide: [0, 100, 128, 0, 13, 0],
}
const server = await createServer({ server: { host: '127.0.0.1', port: 4388 } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({
    viewport: { width: 1600, height: 800 },
    reducedMotion: 'reduce',
  })
  await mkdir('public/views', { recursive: true })
  await p.route('**/world/engine.js*', async (r) => {
    const response = await r.fetch()
    const body = (await response.text()).replace(
      /renderer\.render\(scene, camera\)/,
      'if(window.view){camera.position.set(...view.slice(0,3));camera.lookAt(...view.slice(3));camera.fov=view[2]===34?78:58;camera.updateProjectionMatrix()}renderer.render(scene,camera)',
    )
    if (!body.includes('window.view')) throw Error('Missing capture hook')
    await r.fulfill({ response, body })
  })
  await p.goto(server.resolvedUrls.local[0] + 'island?debug')
  await p.waitForFunction(() => window.island)
  await p.keyboard.press('h')
  for (const hour of [3, 5, 2])
    for (const [key, v] of Object.entries(views)) {
      await p.evaluate(
        ([v, hour]) => {
          window.view = v
          settings.quality = 2
          settings.hour = hour
          return new Promise((ok) =>
            requestAnimationFrame(() => requestAnimationFrame(ok)),
          )
        },
        [v, hour],
      )
      await p.screenshot({
        path: 'public/views/' + key + hour + '.jpg',
        quality: 86,
      })
    }
} finally {
  await browser.close()
  await server.close()
}
