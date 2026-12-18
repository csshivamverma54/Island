import { companion } from './companion/controller'
import './style-extra.css'
import { sites } from './geo'
import { pages } from './portfolio'
import { metadata } from './seo.js'
import { games } from './arena/list'
import { research, areas, areaNames } from './innovation/research'
import { catalog } from './catalog'
import { SecondaryPageShell } from './stations'
import { audio } from './sound'
const $ = (id: string) => document.getElementById(id)!
const canvas = $('world') as HTMLCanvasElement,
  ui = $('ui')
const prefs = {
  quality: 4,
  hour: 3,
  weather: 1,
  sensitivity: 1,
  reduce: matchMedia('(prefers-reduced-motion:reduce)').matches,
  master: 0.5,
  environment: 0.6,
  music: 0.13,
  effects: 0.45,
}
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem('island-v1') || '{}'))
} catch {}
const query = new URLSearchParams(location.search)
let S = {
  ...prefs,
  live: false,
  intro: false,
  mode: 0,
  debug: query.has('debug'),
  position: [5, 59, 0],
  finished: () => hud(),
}
const sound = audio(S)
Object.assign(S, { sound })
function unlock(e: Event) {
  if (
    !e.isTrusted ||
    (e.target as Element)?.closest?.('#audio,[data-ambience]')
  )
    return
  const old = sound.on
  sound.unlock()
  if (old !== sound.on && $('audio')) {
    $('audio').setAttribute('aria-label', 'Mute sound')
    $('audio').title = 'Mute sound'
    $('audio').innerHTML = icon('Sound')
  }
}
for (const event of ['pointerdown', 'keydown', 'touchend'])
  document.addEventListener(event, unlock, true)
document.addEventListener('click', (e) => {
  if ((e.target as Element).closest('[data-ambience]')) sound.toggle()
})

let engine:
  Awaited<ReturnType<typeof import('./world/engine').create>> | undefined
let request: Promise<void> | undefined,
  failed = false,
  path = '',
  hidden = false
const labels = ['Orbit', 'Third person', 'First person'],
  hours = ['Sunrise', 'Morning', 'Afternoon', 'Golden hour', 'Sunset', 'Night']
const art: Record<string, string> = {
  Map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  Sound: 'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  Muted: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  Settings:
    'M3 6h6m4 0h8M3 12h12m4 0h2M3 18h3m4 0h11M9 4h4v4H9zM15 10h4v4h-4zM6 16h4v4H6z',
  Mode: 'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  Menu: 'M3 6h18M3 12h18M3 18h18',
  Compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 7l-3 7-7 3 3-7z',
}
const icon = (key: string) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  art[key] +
  '"/></svg>'
const brand =
  '<a class="brand" href="/island"><svg viewBox="0 0 48 34" aria-hidden="true"><path d="M2 28 17 7l7 10L34 3l12 25zM15 28l9-11 8 11M6 33h36"/></svg>AI/ML ISLAND</a>'
function go(to: string) {
  history.pushState({}, '', to)
  render()
}
function mode(n: number, i?: number) {
  S.mode = n
  engine?.C.setMode(n, i)
  hud()
  canvas.focus()
}
function hint(i: number) {
  if (!$('hint')) return
  $('hint').textContent =
    i >= 0
      ? (S.mode ? 'E · ' : '') + sites[i].name
      : S.mode
        ? 'WASD to move · E to enter · M for map'
        : 'Drag to orbit  /  Scroll to zoom'
}
function hud() {
  if (!S.live) return
  if (S.intro) {
    ui.innerHTML =
      '<footer><button id="skip">Skip intro →</button><a href="/quick">Quick Portfolio</a></footer>'
    $('skip').onclick = () => {
      engine?.C.skip()
      hud()
    }
    return
  }
  let button = (id: string, title: string, key = id) =>
    '<button id="' +
    id +
    '" title="' +
    title +
    '" aria-label="' +
    title +
    '">' +
    icon(key) +
    '</button>'
  ui.innerHTML =
    '<header>' +
    brand +
    '<nav>' +
    button('Map', 'Map') +
    button(
      'audio',
      sound.on ? 'Mute sound' : 'Enable sound',
      sound.on ? 'Sound' : 'Muted',
    ) +
    button('Settings', 'Settings') +
    button('Mode', 'Exploration mode') +
    button('Menu', 'Menu') +
    '</nav></header><footer><a href="/quick">Quick Portfolio ↗</a><div class="center"><button id="explore">' +
    icon('Compass') +
    (S.mode ? 'Island map' : 'Explore the Island') +
    '</button><small id="hint"></small></div><div class="stamp">' +
    labels[S.mode] +
    ' &nbsp; / &nbsp; ' +
    hours[S.hour] +
    '</div></footer>' +
    (S.mode
      ? '<div id="stick" aria-label="Drag to walk"></div><button id="jump">Jump</button>'
      : '')
  for (let id of ['Map', 'Settings', 'Menu'])
    $(id).onclick = () => go('/' + id.toLowerCase())
  $('explore').onclick = () => go('/map')
  $('audio').onclick = () => {
    sound.toggle()
    hud()
  }
  $('Mode').onclick = () => {
    if ($('modes')) {
      $('modes').remove()
      return
    }
    ui.insertAdjacentHTML(
      'beforeend',
      '<div id="modes">' +
        labels
          .map((l, i) => '<button data-mode="' + i + '">' + l + '</button>')
          .join('') +
        (S.mode
          ? '<button id="reset">Return to dock</button>'
          : '<button id="spin">Toggle auto orbit</button>') +
        (S.mode === 2
          ? '<button id="lock">Capture mouse · Esc releases</button>'
          : '') +
        '<button id="hide">Hide interface · H / tap to restore</button>' +
        (document.fullscreenEnabled
          ? '<button id="full">Toggle fullscreen</button>'
          : '') +
        '</div>',
    )
    $('modes').onclick = (e) => {
      let t = e.target as HTMLElement
      if (t.dataset.mode) mode(+t.dataset.mode)
      if (t.id === 'reset') engine?.C.reset()
      if (t.id === 'spin') engine?.C.toggle()
      if (t.id === 'lock') canvas.requestPointerLock()
      if (t.id === 'hide') toggleUI()
      if (t.id === 'full')
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
      $('modes')?.remove()
      canvas.focus()
    }
  }
  if (S.mode) {
    $('jump').onclick = () => engine?.C.jump()
    let stick = $('stick')
    stick.onpointerdown = (e) => stick.setPointerCapture(e.pointerId)
    stick.onpointermove = (e) => {
      if (stick.hasPointerCapture(e.pointerId)) {
        let b = stick.getBoundingClientRect()
        engine?.C.stick(
          (e.clientX - b.left) / 49 - 1,
          (e.clientY - b.top) / 49 - 1,
        )
      }
    }
    stick.onlostpointercapture = () => engine?.C.stick(0, 0)
  }
  hint(-1)
}
function toggleUI() {
  hidden = !hidden
  ui.hidden = hidden
}
canvas.addEventListener('pointerdown', (e) => {
  if (hidden && e.pointerType === 'touch') toggleUI()
})
function settings(el: HTMLElement) {
  const companionButton = document.createElement('button')
  companionButton.textContent = 'Companion settings'
  companionButton.onclick = () => mochi.open('prefs')
  el.append(companionButton)
  let lists: Record<string, string[]> = {
    quality: ['Low', 'Medium', 'High', 'Ultra', 'Adaptive'],
    hour: hours,
    weather: [
      'Clear',
      'Light clouds',
      'Overcast',
      'Tropical rain',
      'Mist',
      'Post-rain',
    ],
  }
  for (let id of Object.keys(prefs) as (keyof typeof prefs)[]) {
    let control = lists[id]
      ? '<select id="' +
        id +
        '">' +
        lists[id]
          .map(
            (v, i) =>
              '<option value="' +
              i +
              '" ' +
              (S[id] === i ? 'selected' : '') +
              '>' +
              v +
              '</option>',
          )
          .join('') +
        '</select>'
      : id === 'reduce'
        ? '<input type="checkbox" id="reduce" ' +
          (S.reduce ? 'checked' : '') +
          '>'
        : '<input type="range" id="' +
          id +
          '" value="' +
          S[id] +
          '" min="' +
          (id === 'sensitivity' ? 0.1 : 0) +
          '" max="' +
          (id === 'sensitivity' ? 2 : 1) +
          '" step=".05">'
    el.insertAdjacentHTML(
      'beforeend',
      '<label>' +
        ((
          {
            hour: 'Time of day',
            reduce: 'Reduced motion',
            effects: 'Interface sounds',
            quality: 'Graphics',
            sensitivity: 'Look sensitivity',
          } as Record<string, string>
        )[id] || id) +
        control +
        '</label>',
    )

    $(id).oninput = () => {
      let input = $(id) as HTMLInputElement
      let update = { [id]: id === 'reduce' ? input.checked : +input.value }
      Object.assign(S, update)
      Object.assign(prefs, update)
      localStorage.setItem('island-v1', JSON.stringify(prefs))
      sound.update()
    }
  }
}
function visit(i: number, walk: boolean) {
  if (failed) {
    go(sites[i].path)
    return
  }
  go('/island')
  request?.then(() => {
    if (!S.live) return
    if (walk) mode(1, i)
    else engine?.C.select(i)
  })
}
let disposeRoom: ((() => void) & { historyChange?: () => boolean }) | undefined
function render() {
  disposeRoom?.()
  disposeRoom = undefined
  path = location.pathname.replace(/\/$/, '') || '/'
  const aliases: Record<string, string> = {
    'camera-lock': 'failures',
    'signer-transfer': 'research',
    'signal-bench': 'experiments',
    'gesture-prototype': 'prototypes',
    'hold-time': 'ideas',
  }
  if (
    path.startsWith('/innovation/') &&
    Object.hasOwn(aliases, path.split('/')[2])
  ) {
    path = '/innovation/' + aliases[path.split('/')[2]]
    history.replaceState({}, '', path)
  }
  if (
    path === '/playground' &&
    !new URLSearchParams(location.search).has('demo')
  ) {
    path = '/arena'
    history.replaceState({}, '', path)
  }
  if (path === '/data-science') {
    const id = new URLSearchParams(location.search).get('demo')
    path = id ? '/playground' : '/innovation'
    history.replaceState({}, '', path + location.search)
  }
  let world = path === '/' || path === '/island'
  const worldFallback = failed && world
  if ((!world && !(path in pages)) || worldFallback) {
    path = '/quick'
    // A missing WebGL context changes the presentation, not the home URL.
    if (!worldFallback) history.replaceState({}, '', path)
    world = false
  }
  if (!world && S.intro) {
    S.intro = false
    engine?.C.skip()
  }
  S.live = world
  mochi.onRoute(path)
  ui.hidden = hidden = false
  const seoPath = worldFallback ? (location.pathname.replace(/\/$/, '') || '/') : path
  const seoId = seoPath.split('/').at(-1) || ''
  const game = games.find(g => seoPath === '/arena/' + g[0])
  const study = research.find(s => seoPath === '/innovation/' + s.id)
  const areaIndex = areas.findIndex(area => area === seoId)
  const product = catalog.find(p => seoPath === '/featured/' + p.id || seoPath === '/projects/' + p.id)
  const pageText = (pages as Record<string, string[]>)[seoPath] || []
  const meta = metadata(seoPath,
    game?.[1] || study?.title || (seoPath.startsWith('/innovation/') && areaIndex >= 0 ? areaNames[areaIndex] : '') || product?.name || pageText[0],
    game?.[2] || study?.summary || product?.fullDescription || pageText[1])
  document.title = meta.title
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', meta.canonical)
  for (const [selector, value] of [
    ['meta[name="description"]', meta.description],
    ['meta[name="robots"]', meta.indexable ? 'index, follow, max-image-preview:large' : 'noindex, follow'],
    ['meta[property="og:title"]', meta.title],
    ['meta[property="og:description"]', meta.description],
    ['meta[property="og:url"]', meta.canonical],
    ['meta[name="twitter:title"]', meta.title],
    ['meta[name="twitter:description"]', meta.description],
  ]) document.querySelector(selector)?.setAttribute('content', value)
  document.body.className = world ? 'island' : 'page'
  engine?.C.clear()
  engine?.sync()
  sound.update()
  if (world) {
    if (engine) {
      hud()
      canvas.focus()
      return
    }
    S.intro = path === '/' && !S.reduce && !sessionStorage.getItem('intro')
    ui.innerHTML =
      '<div class="load"><small>SHIVAM VERMA</small><h1>AI/ML ISLAND</h1><p>An interactive portfolio experience.</p><progress id="load" max="1" value="0"></progress><a href="/quick">Quick Portfolio ↗</a><button id="skip">Skip intro</button></div>'
    $('skip').onclick = () => {
      S.intro = false
      sessionStorage.setItem('intro', '1')
      $('skip').hidden = true
    }
    if (
      !canvas.getContext('webgl2', {
        antialias: true,
        powerPreference: 'high-performance',
      })
    ) {
      failed = true
      render()
      return
    }
    request ??= import('./world/engine')
      .then(async (m) => {
        engine = await m.create(
          canvas,
          S,
          (n: number) => {
            if ($('load')) ($('load') as HTMLProgressElement).value = n
          },
          go,
          hint,
        )
        if (S.debug) Object.assign(window, { island: engine.C, settings: S })
        if (S.live) {
          hud()
          canvas.focus()
        }
      })
      .catch((error) => {
        console.warn('Island unavailable', error)
        failed = true
        if (S.live) render()
      })
    return
  }
  if (document.pointerLockElement) document.exitPointerLock()
  if (path.startsWith('/arena/')) {
    Object.assign(S, { indoor: 'arena', game: path.split('/')[2] })
    sound.update()
    let alive = true,
      remove: (() => void) | undefined
    disposeRoom = () => {
      alive = false
      remove?.()
      Object.assign(S, { game: null })
    }
    ui.innerHTML = '<div class="load">Opening chamber…</div>'
    import('./arena/play.js')
      .then(async (m) => {
        if (!alive) return
        const unmount = await m.play(ui, path, S, go)
        if (alive) remove = unmount
        else unmount()
      })
      .catch((e) => {
        console.warn(e)
        if (alive)
          ui.innerHTML =
            '<div class="load">Could not start 3D chamber. <a href="/arena">Arena hub</a></div>'
      })
    return
  }
  disposeRoom = SecondaryPageShell(ui, path, {
    S,
    brand,
    settings,
    visit,
    failed,
    go,
  })
  sound.update()
  window.scrollTo(0, 0)
}
document.addEventListener('click', (e) => {
  let a = (e.target as HTMLElement).closest('a')
  sound.click()
  if (
    a &&
    !a.hasAttribute('download') &&
    !a.target &&
    !a.pathname.endsWith('.pdf') &&
    a.origin === location.origin &&
    !e.ctrlKey &&
    !e.metaKey
  ) {
    e.preventDefault()
    go(a.pathname + a.search + a.hash)
  }
})
window.onpopstate = () => {
  if (!disposeRoom?.historyChange?.()) render()
}
window.addEventListener('keydown', (e) => {
  if (
    (e.target instanceof Element && !!e.target.closest('#companion')) ||
    e.defaultPrevented ||
    e.repeat ||
    e.target instanceof HTMLTextAreaElement ||
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLSelectElement
  )
    return
  if (e.code === 'Escape') {
    if (!engine && S.live) {
      S.intro = false
      return
    }
    if (hidden) toggleUI()
    else if (S.intro && S.live) {
      engine?.C.skip()
      hud()
    } else go(S.live ? '/menu' : '/island')
  }
  if (e.code === 'KeyM') go(path === '/map' ? '/island' : '/map')
  if (S.live && engine && e.code === 'KeyH') toggleUI()
})
const mochi = companion(S, go, visit, undefined)
Object.assign(S, { skipTravel: () => engine?.C.finish() })
render()
