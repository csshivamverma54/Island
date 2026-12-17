import { areas, research, researchRoutes } from '../src/innovation/research.ts'
import { catalog, routes, featured } from '../src/catalog.ts'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
assert(new Set(researchRoutes).size === researchRoutes.length)
assert(
  featured && new Set(routes).size === routes.length,
  'Missing or duplicate route',
)
for (const row of research) {
  assert(
    row.visibility === 'public' &&
      row.areas.every((a) => areas.includes(a)) &&
      row.title &&
      row.status &&
      row.notes.length &&
      (!row.areas.includes('experiments') || row.steps?.length),
    'Only explicitly public, complete research records are allowed',
  )
  if (row.repository) assert(/^https:\/\/[^<>"'\s]+$/.test(row.repository))
  for (const [, , nodes] of row.steps || [])
    assert(
      nodes.length > 0 &&
        nodes.length <= 7 &&
        nodes.every((i) => Number.isInteger(i) && i >= 0 && i < 6),
    )
  if (row.positions)
    assert(
      row.positions.length === 6 &&
        row.positions.every(([x, z]) => Math.hypot(x, z) < 0.61),
    )
  if (row.status === 'Published')
    assert(row.document, 'Publication requires a link')
}
for (const p of catalog)
  assert(
    p.architecture.length &&
      p.name &&
      p.developmentHistory.length &&
      /^#[0-9a-f]{6}$/i.test(p.brand),
  )
for (const row of [...research, ...catalog]) {
  assert(/^[a-z0-9-]+$/.test(row.id))
  for (const [, link] of row.links || [])
    assert(/^https:\/\/|^\/(?!\/)/.test(link) && !/[<>"']/.test(link))
  for (const path of [
    ...(row.screenshots || []).map((x) => x[0]),
    ...(row.images || []),
    row.document,
    row.logo,
    row.video,
  ].filter(Boolean))
    assert(
      /^\/exhibit\/[\w.-]+$/.test(path) && existsSync('public' + path),
      'Missing public exhibit asset',
    )
}
console.log('Public catalog validated')
