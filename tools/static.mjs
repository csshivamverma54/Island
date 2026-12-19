import { researchRoutes, research, areas, areaNames } from '../src/innovation/research.ts'
import { games, gameRoutes } from '../src/arena/list.ts'
import { routes, catalog } from '../src/catalog.ts'
import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { origin, siteName, description, primary, aliases, metadata } from '../src/seo.js'

const paths = new Set([
  '', 'island', 'settings', 'quick', 'menu', 'map', 'experience', 'about',
  'education', 'skills', 'resume', 'projects', 'projects/gesturebridge',
  'projects/student-score-prediction', 'contact', 'playground', 'arena',
  ...gameRoutes, ...researchRoutes, 'innovation/camera-lock',
  'innovation/signal-bench', 'innovation/signer-transfer', 'innovation/hold-time',
  'innovation/gesture-prototype', 'data-science', 'featured', 'innovation', ...routes,
])
const template = await readFile('dist/index.html', 'utf8')
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const image = origin + '/island-preview.jpg'
const person = {
  '@type': 'Person', '@id': origin + '/#shivam-verma', name: 'Shivam Verma',
  url: origin + '/', sameAs: ['https://github.com/csshivamverma54', 'https://www.linkedin.com/in/csshivamverma54/'],
}
const schema = {
  '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: 'AI/ML Island', alternateName: ['AIML Island', 'Shivam Island', 'Shivam AI/ML Island', 'Shivam AIML Island'], creator: { '@id': person['@id'] }, inLanguage: 'en' },
    person,
    { '@type': 'ProfilePage', '@id': origin + '/#profile', url: origin + '/', name: siteName, description, mainEntity: { '@id': person['@id'] }, isPartOf: { '@id': origin + '/#website' }, image },
  ],
}
const linkLabels = {
  '/quick': 'Quick Portfolio', '/about': 'About Shivam Verma', '/projects': 'AI/ML projects',
  '/featured': 'Featured project pavilion', '/innovation': 'Innovation Foundry',
  '/arena': 'Underground AI Arena', '/skills': 'Technical skills', '/experience': 'Engineering experience',
  '/education': 'Education and certifications', '/resume': 'Résumé', '/contact': 'Contact',
}
const links = Object.entries(linkLabels).map(([url,label]) => '<li><a href="' + url + '/">' + escape(label) + '</a></li>').join('')
const routesWithContent = []
for (const path of paths) {
  const url = '/' + path
  const id = path.split('/').at(-1)
  const game = games.find(g => path === 'arena/' + g[0])
  const study = research.find(s => path === 'innovation/' + s.id)
  const areaIndex = areas.indexOf(id)
  const item = catalog.find(p => path === 'featured/' + p.id || path === 'projects/' + p.id)
  const name = game?.[1] || study?.title || (path.startsWith('innovation/') && areaIndex >= 0 ? areaNames[areaIndex] : '') || item?.name || ''
  const summary = game?.[2] || study?.summary || item?.fullDescription || ''
  const meta = metadata(url, name, summary)
  const home = url === '/' || url === '/island'
  const heading = home ? 'Shivam Verma — AI/ML Island' : meta.title.split(' | ')[0]
  const head = [
    '<title>' + escape(meta.title) + '</title>',
    '<meta name="description" content="' + escape(meta.description) + '">',
    '<meta name="robots" content="' + (meta.indexable ? 'index, follow, max-image-preview:large' : 'noindex, follow') + '">',
    '<link rel="canonical" href="' + escape(meta.canonical) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="AI/ML Island">',
    '<meta property="og:title" content="' + escape(meta.title) + '">',
    '<meta property="og:description" content="' + escape(meta.description) + '">',
    '<meta property="og:url" content="' + escape(meta.canonical) + '">',
    '<meta property="og:image" content="' + image + '">',
    '<meta property="og:image:alt" content="Aerial view of Shivam Verma’s AI/ML Island">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + escape(meta.title) + '">',
    '<meta name="twitter:description" content="' + escape(meta.description) + '">',
    '<meta name="twitter:image" content="' + image + '">',
    ...(home ? ['<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>'] : []),
  ].join('\n    ')
  const fallback = '<main id="ui"><article class="static-portfolio"><h1>' + escape(heading) + '</h1><p>' + escape(meta.description) + '</p>' +
    (home || url === '/quick' ? '<p>Shivam’s AI/ML Island is an interactive portfolio by Shivam Verma, a Computer Science student at the University of Mumbai. Explore machine learning, computer vision, data science, engineering and research.</p><h2>Selected projects</h2><p><a href="/projects/gesturebridge/">GestureBridge</a> — sign language communication using MediaPipe and PyTorch. <a href="/projects/student-score-prediction/">Student Score Prediction</a> — regression with Python and scikit-learn.</p>' : '') +
    '<nav aria-label="Portfolio destinations"><h2>Explore AI/ML Island</h2><ul>' + links + '</ul></nav><p><a href="https://github.com/csshivamverma54">GitHub</a> · <a href="https://www.linkedin.com/in/csshivamverma54/">LinkedIn</a></p></article></main>'
  const html = template.replace(/<title>[^<]*<\/title>/, head).replace('<main id="ui"></main>', fallback)
  assert(html.includes('class="static-portfolio"') && html.includes('rel="canonical"'), 'SEO template did not match')
  const dir = path ? 'dist/' + path : 'dist'
  await mkdir(dir, { recursive: true })
  await writeFile(dir + '/index.html', html)
  if (meta.indexable && !aliases[url] && (primary[url] || game || study || areaIndex >= 0)) routesWithContent.push(meta.canonical)
}
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + [...new Set(routesWithContent)].map(url => '  <url><loc>' + escape(url) + '</loc></url>').join('\n') + '\n</urlset>\n'
const urls = [...new Set(routesWithContent)]
assert(urls.includes(origin + '/') && urls.every(u => u.startsWith(origin + '/') && u.endsWith('/')), 'Invalid sitemap URL')
await writeFile('dist/sitemap.xml', sitemap)
await writeFile('dist/sitemap.txt', urls.join('\n') + '\n')
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\nSitemap: ' + origin + '/sitemap.txt\n')
await copyFile('docs/views/front.jpg', 'dist/island-preview.jpg')
for (const file of ['FONT-LICENSE', 'THREE-LICENSE', 'docs/ASSET_REGISTER.md'])
  await copyFile(file, 'dist/' + file.split('/').at(-1))
console.log('SEO: generated canonical HTML, sitemap and robots.txt for ' + routesWithContent.length + ' indexable routes.')
