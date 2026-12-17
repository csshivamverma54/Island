import { research, topics, areas, areaNames } from './research'
import { Timeline } from '../records'
import { link } from '../portfolio'
const article = (
  r,
) => `<small>${r.category} · ${r.status}</small><h3>${r.title}</h3><p>${r.summary}</p>${Timeline(...r.notes)}
${r.repository ? link(r.repository, 'Source repository') : ''}
${r.images?.map((url) => `<a href="${url}" target="_blank" rel="noopener"><img width="100%" src="${url}" alt="${r.title}"></a>`).join('') || ''}
${r.document ? `<iframe title="Document reader" src="${r.document}"></iframe><a href="${r.document}" target="_blank" rel="noopener">Full document · Zoom</a>` : ''}
${r.video ? `<video controls width="100%" src="${r.video}"></video>` : ''}`
export function initialArea(path) {
  const slug = path.split('/')[2]
  if (!slug) return -1
  const i = areas.indexOf(slug)
  if (i >= 0) return i
  return areas.indexOf(research.find((r) => r.id === slug)?.areas[0])
}
export const studies = research.filter((r) => r.areas.includes('research'))
export const drawers = [
  ...new Set(
    research.filter((r) => r.areas.includes('ideas')).map((r) => r.category),
  ),
]
export function foundryRecords(l) {
  const slug = l.path.split('/')[2],
    requested = research.find((r) => r.id === slug)
  function file(area, i, entry, group) {
    const rows = research.filter(
      (r) => r.areas.includes(area) && (!group || r.category === group),
    )
    const r = entry || rows.find((r) => r === requested) || rows[0]
    const name = entry?.title || group || areaNames[i]
    if (!r)
      return {
        name,
        style: 'paper',
        body:
          '<p>No public records in this collection yet.</p>' +
          link('/innovation/research', 'Explore proposed studies'),
      }
    if (area === 'experiments')
      return {
        name,
        style: 'screen',
        body: `<small>Concept walkthrough · Illustrative only</small><label>Topic<select id="topic">${topics.map((t) => `<option value="${t.id}">${t.title}</option>`).join('')}</select></label><h3 id="stage"></h3><p id="step-note" aria-live="polite"></p><div class="mechanism"><button>Back</button><button>Play</button><button>Next</button><button>Replay</button></div><details><summary>Inspect component</summary><div id="component"></div></details>`,
        setup(el, scene) {
          const menu = el.querySelector('#topic'),
            [back, play, next, replay] =
              el.querySelectorAll('.mechanism button')
          let index = 0,
            timer
          menu.value = new URLSearchParams(location.search).get('topic') || r.id
          if (menu.selectedIndex < 0) menu.selectedIndex = 0
          function stop() {
            clearInterval(timer)
            timer = null
            play.textContent = 'Play'
          }
          function draw() {
            const t = topics[menu.selectedIndex],
              [title, note, nodes] = t.steps[index]
            el.querySelector('#stage').textContent =
              index + 1 + ' / ' + t.steps.length + ' · ' + title
            el.querySelector('#step-note').textContent = note
            el.querySelector('#component').innerHTML =
              '<p>Active stations ' +
              nodes.map((n) => n + 1).join(' → ') +
              '</p>' +
              article(t)
            back.disabled = !index
            next.disabled = index === t.steps.length - 1
            scene()?.simulate({
              nodes,
              kind: t.mechanism,
              index,
              positions: t.positions,
            })
            if (next.disabled) stop()
          }
          function run() {
            stop()
            if (next.disabled) index = 0
            draw()
            play.textContent = 'Pause'
            timer = setInterval(() => {
              index++
              draw()
            }, 2100)
          }
          menu.onchange = () => {
            stop()
            index = 0
            draw()
          }
          play.onclick = () => (timer ? stop() : run())
          back.onclick = () => {
            stop()
            index--
            draw()
          }
          next.onclick = () => {
            stop()
            index++
            draw()
          }
          replay.onclick = () => {
            index = 0
            run()
          }
          draw()
          return stop
        },
      }
    const body = `<div class="study-files">${rows.length > 1 ? rows.map((a, j) => `<button data-file="${j}">${a.title}</button>`).join('') : ''}</div><div class="study"></div>`
    return {
      name,
      style: area === 'prototypes' ? 'screen' : 'paper',
      body,
      setup(el, scene) {
        const show = (a) => {
          const host = el.querySelector('.study')
          host.innerHTML =
            article(a) +
            (a.steps
              ? link(
                  '/innovation/experiments?topic=' + a.id,
                  'Run concept in chamber',
                )
              : '')
          if (area === 'research' && !entry)
            scene()?.focus(6 + studies.indexOf(a))
          if (area === 'ideas')
            scene()?.simulate({ drawer: drawers.indexOf(a.category) })
          if (a.id === 'path-probe') probe(host, scene)
        }
        el.querySelectorAll('[data-file]').forEach(
          (b) => (b.onclick = () => show(rows[+b.dataset.file])),
        )
        show(r)
      },
    }
  }
  return [
    ...areas.map((a, i) => file(a, i)),
    ...studies.map((r) => file('research', 0, r)),
    ...drawers.map((g) => file('ideas', 2, null, g)),
  ]
}
function probe(el, scene) {
  const controls = document.createElement('div')
  controls.className = 'probe'
  el.prepend(controls)
  const blocked = new Set([7, 12, 17])
  function change(i) {
    if (i !== 0 && i !== 24) {
      if (blocked.has(i)) blocked.delete(i)
      else blocked.add(i)
    }
    const q = [0],
      from = new Map([[0, -1]])
    for (const u of q)
      for (const v of [u - 5, u + 5, u - 1, u + 1])
        if (
          v >= 0 &&
          v < 25 &&
          Math.abs((v % 5) - (u % 5)) <= 1 &&
          !from.has(v) &&
          !blocked.has(v)
        ) {
          from.set(v, u)
          q.push(v)
        }
    const path = []
    if (from.has(24)) for (let v = 24; v >= 0; v = from.get(v)) path.push(v)
    controls.innerHTML =
      Array.from(
        { length: 25 },
        (_, j) =>
          `<button aria-label="Cell ${j + 1}" class="${blocked.has(j) ? 'wall' : path.includes(j) ? 'route' : ''}">${j === 0 ? 'A' : j === 24 ? 'B' : blocked.has(j) ? '×' : '·'}</button>`,
      ).join('') +
      '<output>' +
      (path.length ? path.length - 1 + ' moves' : 'No route') +
      '</output>'
    controls
      .querySelectorAll('button')
      .forEach((b, j) => (b.onclick = () => change(j)))
    scene()?.simulate({ path, blocked })
  }
  change(0)
}
