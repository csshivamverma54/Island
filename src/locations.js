import { researchRoutes } from './innovation/research'
import { games } from './arena/list'
import { featured, routes, catalog } from './catalog'
import { sites } from './geo'
import { project, score } from './portfolio'
export const locations = Object.fromEntries(
  [
    [
      '/about',
      'Research Headquarters',
      'Research',
      'core',
      'Profile & research',
    ],
    [
      '/projects',
      'Projects Observatory',
      'Research',
      'lab',
      'Engineering workstations',
    ],
    [
      '/featured',
      'Featured Project Pavilion',
      'Flagship',
      'pavilion',
      featured.name,
    ],
    [
      '/innovation',
      'Innovation Foundry',
      'Research',
      'foundry',
      'Experiments & engineering notes',
    ],
    [
      '/skills',
      'Technology Archive',
      'Engineering',
      'chip',
      'Tools & applications',
    ],
    [
      '/education',
      'Credential Vault',
      'Knowledge',
      'book',
      'Degree & certification',
    ],
    [
      '/experience',
      'Mission Control',
      'Operations',
      'mission',
      'Internship field log',
    ],
    [
      '/contact',
      'Contact Terminal',
      'Communications',
      'signal',
      'Contact Shivam',
    ],
    [
      '/arena',
      'Underground AI Arena',
      'Experiments',
      'arena',
      'Six playable chambers',
    ],
    [
      '/resume',
      'Career Command',
      'Departures',
      'career',
      'Résumé & career profile',
    ],
    [
      '/playground',
      'Learning lab',
      'Experiments',
      'model',
      'Optional teaching examples',
    ],
    [project, 'GestureBridge', 'Vision', 'hand', 'Sign language & speech'],
    [score, 'Score Prediction', 'Analytics', 'score', 'Linear regression'],
    ['/quick', 'Visitor Center', 'Arrivals', 'island', 'Quick Portfolio'],
    ['/map', 'Island Map', 'Navigation', 'map', 'Routes & fast travel'],
    ['/menu', 'Field Guide', 'Navigation', 'guide', 'Destination directory'],
    [
      '/settings',
      'Systems Control',
      'Operations',
      'settings',
      'Island preferences',
    ],
  ].map(([path, name, sector, kind, description], i) => [
    path,
    {
      path,
      name,
      sector,
      kind,
      description,
      number: String(i + 1).padStart(2, '0'),
      site: sites.find((s) => s.path === path),
    },
  ]),
)
for (const [id, name, description] of games)
  locations['/arena/' + id] = {
    ...locations['/arena'],
    name,
    description,
    path: '/arena/' + id,
    kind: id,
    site: undefined,
  }
for (const r of [...routes, ...researchRoutes]) {
  const l = locations['/' + r.split('/')[0]]
  locations['/' + r] = {
    ...l,
    path: '/' + r,
    product: catalog.find((p) => r === 'featured/' + p.id),
  }
}
const icons = {
  arena: 'M3 7h18v12H3zM7 10v6M4 13h6M15 13h1m2-2h1',
  pavilion: 'M2 19h20M4 16V7l8-4 8 4v9M8 16V9h8v7z',
  foundry: 'M9 3h6M10 3v6l-7 11h18L14 9V3M7 14h10',
  core: 'M12 2 21 7v10l-9 5-9-5V7z M3 7l9 5 9-5M12 22V12M8 5l9 5',
  lab: 'M8 3h8m-6 0v7L3 20q0 1 2 1h14q2 0 2-1l-7-10V3M7 14h10',
  hand: 'M7 13V6a1.5 1.5 0 0 1 3 0v6-9a1.5 1.5 0 0 1 3 0v9-7a1.5 1.5 0 0 1 3 0v8-5a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-12 4l-5-7q0-3 3-2l2 2',
  data: 'M4 19V9h3v10z M11 19V4h3v15z M18 19v-7h3v7z',
  chip: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  book: 'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14',
  mission:
    'M20 12a8 8 0 1 1-8-8m0 8 9-9m-4 4V3l-3 3v4h4l3-3zM15 12a3 3 0 1 1-3-3',
  signal:
    'M10 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12 13v9M7 6q-5 5 0 10m10-10q5 5 0 10M4 3q-8 8 0 16m16-16q8 8 0 16',
  model: 'M4 12 12 4l8 8-8 8zM4 12h16M12 4v16',
  career: 'M3 7h18v13H3z M8 7V4h8v3M3 12l9 2 9-2M12 12v4',
  score: 'M3 3v18h18M6 16l5-6 4 3 6-8m-5 0h5v5',
  island: 'M2 20 9 8l4 6 4-9 5 15z',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  guide: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  settings:
    'M3 6h6m4 0h8M3 12h12m4 0h2M3 18h3m4 0h11M9 4h4v4H9zM15 10h4v4h-4zM6 16h4v4H6z',
  profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  back: 'M20 12H4m7-7-7 7 7 7',
  close: 'M5 5l14 14M19 5 5 19',
}
export const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`
