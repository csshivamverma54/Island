import { researchRoutes } from '../src/innovation/research.ts'
import { gameRoutes } from '../src/arena/list.ts'
import { routes } from '../src/catalog.ts'
import { mkdir, copyFile } from 'node:fs/promises'
for (let path of [
  'island',
  'settings',
  'quick',
  'menu',
  'map',
  'experience',
  'about',
  'education',
  'skills',
  'resume',
  'projects',
  'projects/gesturebridge',
  'projects/student-score-prediction',
  'contact',
  'playground',
  'arena',
  ...gameRoutes,
  ...researchRoutes,
  'innovation/camera-lock',
  'innovation/signal-bench',
  'innovation/signer-transfer',
  'innovation/hold-time',
  'innovation/gesture-prototype',
  'data-science',
  'featured',
  'innovation',
  ...routes,
]) {
  await mkdir('dist/' + path, { recursive: true })
  await copyFile('dist/index.html', 'dist/' + path + '/index.html')
}
for (const file of ['FONT-LICENSE', 'THREE-LICENSE', 'docs/ASSET_REGISTER.md'])
  await copyFile(file, 'dist/' + file.split('/').at(-1))
