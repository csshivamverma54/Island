import { chromium } from '@playwright/test'
import { readdir, readFile } from 'node:fs/promises'
const [folder, pattern = 'jpg$', width = 320, cols = 4, file = 'review.jpg'] =
  process.argv.slice(2)
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({
  viewport: { width: Number(width) * Number(cols), height: 80 },
})
const parts = []
for (const name of (await readdir(folder)).filter((s) =>
  new RegExp(pattern).test(s),
)) {
  const data = (await readFile(folder + '/' + name)).toString('base64')
  parts.push(
    '<div>' + name + '<img src="data:image/jpeg;base64,' + data + '"></div>',
  )
}
await page.setContent(
  `<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${width}px);background:#162729;color:white;font:12px Arial}img{width:100%;display:block}</style>${parts.join('')}`,
)
await page.screenshot({ path: file, quality: 88, fullPage: true })
await browser.close()
