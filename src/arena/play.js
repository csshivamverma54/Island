import './style.css'
import { games } from './list'
import { stage } from './stage'
const loaders = [
  () => import('./train'),
  () => import('./strategy'),
  () => import('./eco'),
  () => import('./draw'),
  () => import('./race'),
  () => import('./swarm'),
]
export const awards = [
  'First steps',
  'Pathfinder',
  'Strategist',
  'Evolution engineer',
  'Digital artist',
  'Racing engineer',
  'Swarm commander',
  'Arena explorer',
]
export function read(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem('arena:' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key, value) {
  try {
    localStorage.setItem('arena:' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export const button = (key, name = key) =>
  `<button data-do="${key}">${name}</button>`
export const choice = (key, options, active) =>
  `<label>${key} <select aria-label="${key}" data-do="${key}">${options.map((s, i) => `<option value="${i}" ${active === i ? 'selected' : ''}>${s}</option>`).join('')}</select></label>`
export const range = (key, value, min, max, step = 1) =>
  `<label>${key} <input type="range" aria-label="${key}" min="${min}" max="${max}" value="${value}" step="${step}" data-do="${key}"></label>`
export const pad = () =>
  '<div class="pad">' +
  ['←', '↑', '↓', '→']
    .map((s, i) => button(['left', 'up', 'down', 'right'][i], s))
    .join('') +
  '</div>'
export async function play(ui, path, S, go) {
  const i = games.findIndex((g) => path.endsWith('/' + g[0])),
    [id, name, goal, col] = games[i]
  const root = document.createElement('div')
  root.className = 'game ' + id
  root.style.setProperty('--tint', col)
  root.innerHTML = `<div class="bay"><a href="/arena" class="exit">← Arena</a><h1>${name}</h1><button data-ambience>Sound</button>${button('pause', 'Pause') + button('restart', 'Restart') + button('help', 'How it works') + button('awards', '★')}</div>
 <div class="board" tabindex="0" aria-label="${name} play surface"></div>
 <div class="readout"><div class="stats"></div><div role="status" class="tipline">${goal}</div></div>
 <div class="belt" aria-label="Game controls"></div><dialog class="manual"><button class="shut">Close ×</button><h2></h2><div class="pages"></div></dialog>`
  ui.replaceChildren(root)
  const $ = (s) => root.querySelector(s),
    panel = $('.manual'),
    board = $('.board'),
    keys = new Set()
  S.sound.update()
  const mod = await loaders[i]()
  if (!root.isConnected) return () => {}
  const field = stage(board, S, i, col)
  let disposed = false,
    paused = false,
    last = performance.now(),
    acc = 0,
    frame,
    control,
    game,
    latest = '',
    ts = 0
  function award(n) {
    const earned = read('badges', [])
    if (!earned.includes(n)) {
      save('badges', [...earned, n])
      note('★ ' + awards[n] + ' unlocked', 'proud', true)
    }
  }
  function note(text, mood = 'curious', force = false) {
    if (disposed) return
    $('.tipline').textContent = text
    const now = performance.now()
    if (force || now - ts > 4800) {
      ts = now
      window.dispatchEvent(
        new CustomEvent('arena-cue', { detail: { text, mood } }),
      )
    }
  }
  function pause(v) {
    paused = v
    keys.clear()
    $('.belt').inert = v
    game?.pause?.(v)
    last = performance.now()
    $('.bay [data-do=pause]').textContent = v ? 'Resume' : 'Pause'
    root.classList.toggle('paused', v)
  }
  function setControls(html) {
    $('.belt').innerHTML = html
  }
  function status(msg) {
    if (msg !== latest) {
      $('.stats').textContent = msg
      latest = msg
    }
  }
  function manual(title, html) {
    if (!panel.open) {
      control = paused
      pause(true)
      panel.showModal()
    }
    panel.querySelector('h2').textContent = title
    $('.pages').innerHTML = html
  }
  panel.onclose = () => pause(control)
  $('.shut').onclick = () => panel.close()
  panel.oncancel = (e) => {
    e.preventDefault()
    panel.close()
  }
  const A = {
    ...field,
    $,
    board,
    root,
    keys,
    S,
    goal,
    id,
    name,
    i,
    col,
    go,
    note,
    award,
    read,
    save,
    button,
    choice,
    range,
    pad,
    manual,
    pause,
    tools: setControls,
    status,
    beep: (f) => S.sound.cue(f),
    get paused() {
      return paused
    },
    get dead() {
      return disposed
    },
  }
  game = await mod.init(A)
  if (!root.isConnected) {
    game.dispose?.()
    field.dispose()
    return () => {}
  }
  const visits = new Set(read('visits', []))
  visits.add(id)
  save('visits', [...visits])
  if (visits.size === 6) award(7)
  const help = (level) => {
    const [simple, technical, engineering, source] = game.help
    manual(
      'How it works',
      `<div>${['Simple', 'Technical', 'Engineering'].map((n, j) => button('level' + j, n)).join('')}</div><p>${[simple, technical, engineering][level]}</p><h3>Live state</h3><pre id="facts"></pre>${level === 2 ? '<h3>Running implementation</h3><pre id="code"></pre>' : ''}`,
    )
    $('#facts').textContent = JSON.stringify(game.inspect(), null, 2)
    if (level === 2) $('#code').textContent = source.toString().slice(0, 3500)
  }
  function act(k, v, e) {
    if (!k) return
    if (k === 'pause') pause(!paused)
    else if (k === 'restart') {
      field.unzoom()
      game.reset()
      pause(false)
    } else if (k === 'help') help(0)
    else if (k.startsWith('level')) help(+k.at(-1))
    else if (k === 'awards') {
      const won = read('badges', [])
      manual(
        'Local progress',
        awards
          .map((a, n) => '<p>' + (won.includes(n) ? '★ ' : '○ ') + a + '</p>')
          .join('') + button('clear-all', 'Clear arena saves…'),
      )
    } else if (k === 'clear-all')
      manual(
        'Erase arena progress?',
        button('confirm-erase', 'Erase local arena saves and records'),
      )
    else if (k === 'confirm-erase') {
      for (const key of Object.keys(localStorage))
        if (key.startsWith('arena:')) localStorage.removeItem(key)
      panel.close()
      go(path)
    } else if (!paused || panel.open) game.action?.(k, v, e)
  }
  root.onclick = (e) => {
    const b = e.target.closest('button[data-do]')
    if (b) act(b.dataset.do, undefined, e)
  }
  root.onchange = (e) => {
    if (e.target.matches('select,input')) {
      act(e.target.dataset.do, +e.target.value, e)
      if (!panel.open) board.focus()
    }
  }
  function down(e) {
    if (
      e.defaultPrevented ||
      e.target.closest('#companion,input,textarea,select')
    )
      return
    if (e.code === 'Escape') {
      e.preventDefault()
      if (panel.open) panel.close()
      else go('/arena')
      return
    }
    if (panel.open) return
    if (e.code === 'KeyP') {
      pause(!paused)
      return
    }
    if (e.code === 'KeyH') {
      help(0)
      return
    }
    if (e.target.closest('button,a') && ['Enter', 'Space'].includes(e.code))
      return
    const k =
      {
        ArrowUp: 'up',
        KeyW: 'up',
        ArrowDown: 'down',
        KeyS: 'down',
        ArrowLeft: 'left',
        KeyA: 'left',
        ArrowRight: 'right',
        KeyD: 'right',
        Space: 'play',
        Enter: 'choose',
      }[e.code] || e.key
    if (['up', 'down', 'left', 'right', 'play', 'choose'].includes(k))
      e.preventDefault()
    keys.add(k)
    if (!paused && !e.repeat) game.key?.(k)
  }
  const up = (e) =>
    keys.delete(
      {
        ArrowUp: 'up',
        KeyW: 'up',
        ArrowDown: 'down',
        KeyS: 'down',
        ArrowLeft: 'left',
        KeyA: 'left',
        ArrowRight: 'right',
        KeyD: 'right',
      }[e.code] || e.key,
    )
  const blur = () => {
    keys.clear()
    if (document.hidden) {
      pause(true)
      control = true
    }
  }
  document.addEventListener('visibilitychange', blur)
  window.addEventListener('blur', blur)
  window.addEventListener('keydown', down, true)
  window.addEventListener('keyup', up)
  let drag
  board.onpointerdown = (e) => {
    if (e.target !== field.canvas || field.zooming()) {
      drag = null
      return
    }
    board.focus()
    board.setPointerCapture(e.pointerId)
    drag = e
    game.point?.(field.pointer(e), 'start', e)
  }
  board.onpointermove = (e) => {
    if (drag && !field.zooming()) game.point?.(field.pointer(e), 'move', e)
  }
  board.onpointerup = (e) => {
    if (drag) game.point?.(field.pointer(e), 'end', e)
    drag = null
  }
  board.onpointercancel = () => (drag = null)
  let rendered = 0
  function tick(now) {
    if (disposed) return
    frame = requestAnimationFrame(tick)
    if (document.hidden || now - rendered < (field.low ? 30 : 13)) return
    const dt = Math.min((now - last) / 1000, 0.08)
    last = now
    if (!paused) {
      acc += dt
      while (acc >= 1 / 60) {
        game.step?.(1 / 60)
        acc -= 1 / 60
      }
    }
    game.paint?.(paused ? 0 : dt)
    field.render(paused ? 0 : dt, now - rendered)
    rendered = now
  }
  root.dataset.ready = 'true'
  frame = requestAnimationFrame(tick)
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    game.dispose?.()
    field.dispose()
    document.removeEventListener('visibilitychange', blur)
    window.removeEventListener('blur', blur)
    window.removeEventListener('keydown', down, true)
    window.removeEventListener('keyup', up)
  }
}
