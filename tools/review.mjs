import { chromium } from '@playwright/test'
import { readdir, readFile } from 'node:fs/promises'
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1440, height: 400 } })
let items = []
for (let file of await readdir('docs/views'))
  items.push(
    '<div>' +
      file +
      '<img src="data:image/jpeg;base64,' +
      (await readFile('docs/views/' + file)).toString('base64') +
      '"></div>',
  )
await p.setContent(
  '<style>body{margin:0;display:grid;grid-template-columns:repeat(4,360px);background:#111;color:white;font:15px Arial}img{width:360px;height:202px;display:block;object-fit:contain}</style>' +
    items.join(''),
)
await p.screenshot({ path: '../review.jpg', fullPage: true, quality: 90 })
await b.close()
