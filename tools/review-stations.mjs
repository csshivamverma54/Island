import { chromium } from '@playwright/test'
import { readdir, readFile } from 'node:fs/promises'
const browser = await chromium.launch({ channel: 'chrome' })
const width = Number(process.argv[2] || 1440),
  mobile = width < 700
const w = mobile ? 240 : 480,
  cols = mobile ? 5 : 3
const page = await browser.newPage({
  viewport: { width: w * cols, height: 200 },
})
const directory = 'docs/stations/' + width
const images = []
for (const file of await readdir(directory)) {
  const encoded = (await readFile(directory + '/' + file)).toString('base64')
  images.push(
    '<img alt="' + file + '" src="data:image/jpeg;base64,' + encoded + '">',
  )
}
await page.setContent(
  `<style>body{margin:0;background:#05272a;display:grid;grid-template-columns:repeat(${cols},1fr);gap:2px} img{width:100%;min-width:0}</style>${images.join('')}`,
)
await page.screenshot({
  path: 'docs/stations/review-' + width + '.jpg',
  fullPage: true,
  quality: 88,
})
await browser.close()
