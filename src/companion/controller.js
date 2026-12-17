import './mochi.css'
import { preferences, narrator, stateMachine } from './state'
import { guide, tours } from './tours'
import { assistant, facts } from './knowledge'
import { locations } from '../locations'
import { featured } from '../catalog'
import { sites } from '../geo'
const labels = {
  enabled: 'Enable Mochi',
  visible: 'Show 3D companion',
  follow: 'Follow visitor (off for stationary)',
  intro: 'Automatic introductions',
  context: 'Contextual explanations',
  bubbles: 'Speech bubbles',
  voice: 'Read aloud',
  volume: 'Voice volume',
  reduce: 'Reduce movement',
  idle: 'Idle animations',
  intensity: 'Personality intensity',
  auto: 'Autoplay tours',
  duration: 'Bubble seconds',
}
const actions = {
  'Talk to Mochi': 'talk',
  'Give me a tour': 'tours',
  'Show featured project': '/featured',
  'Explore research': '/innovation',
  'Find a destination': '/map',
  'Explain this location': 'explain',
  'Take me back': '/island',
  'Companion settings': 'prefs',
  'Meet Mochi': 'portrait',
  'Dismiss Mochi': 'hide',
}
const b = (title, key) =>
  `<button type="button" data-action="${key}">${title}</button>`
export function companion(S, go, visit, provider) {
  const root = document.createElement('div')
  root.id = 'companion'
  document.body.append(root)
  root.innerHTML = `<button id="robot" aria-label="Mochi, island guide" title="Talk to Mochi · J"><canvas aria-hidden="true"></canvas></button>
 <button id="restore" hidden>Restore Mochi</button>
 <section id="bubble" aria-label="Mochi" hidden><button aria-label="Dismiss message" data-action="quiet">×</button><span role="status"></span></section>
 <section id="dialogue" aria-label="Mochi controls" hidden></section>
 <section id="itinerary" aria-label="Guided tour" hidden></section>`
  const $ = (s) => root.querySelector(s),
    robot = $('#robot'),
    canvas = $('canvas'),
    restore = $('#restore'),
    panel = $('#dialogue'),
    bubble = $('#bubble'),
    itinerary = $('#itinerary')
  const prefs = preferences(),
    voice = narrator(prefs),
    machine = stateMachine(),
    ask = assistant(provider)
  let flight,
    pending = false,
    failed = false,
    path = '',
    location = '',
    product = featured,
    mode = '',
    bubbleTimer,
    arriveTimer,
    readyTimer,
    last = 0,
    hits = 0,
    previous = 0,
    view = 0,
    pitch = 0,
    pose = 'normal',
    answer = '',
    responsePath = '',
    serial = 0,
    driving = false,
    nextStop = '',
    lastSim = 0
  let greeted = false
  const gaze = [0, 0]
  const reduced = () => S.reduce || prefs.reduce
  const enabled = () =>
    prefs.enabled &&
    prefs.visible &&
    !failed &&
    location !== 'island' &&
    location !== 'map'
  const visited = new Set()
  const tour = guide(
    travel,
    updateTour,
    () => window.location.pathname + window.location.search,
  )
  function save() {
    try {
      localStorage.setItem('mochi-v1', JSON.stringify(prefs))
    } catch {}
  }
  function quiet() {
    clearTimeout(bubbleTimer)
    bubble.hidden = true
    voice.stop()
  }
  function say(line) {
    quiet()
    if (!line || !prefs.enabled || mode || tour.active || !enabled()) return
    voice.say(line, location === 'book')
    if (!prefs.bubbles || S.inspection) return
    bubble.querySelector('span').textContent = line
    bubble.hidden = false
    bubbleTimer = setTimeout(quiet, prefs.duration * 1000)
  }
  function description() {
    if (location === 'pavilion')
      return (
        'This is ' +
        product.name +
        '. Want to trace the signal across the table?'
      )
    if (location === 'foundry')
      return 'Goggles on! Choose a study on the board or step through a mechanism in the chamber.'
    if (S.live)
      return 'Drag to orbit. Choose a building or use the map to start walking.'
    const item = facts.find((f) => f.path.split('?')[0] === path)
    return (
      item?.answer ||
      locations[path]?.description ||
      'Use the map to choose a destination.'
    )
  }
  function travel(url) {
    const [dest] = url.split('?')
    if (!locations[dest] && dest !== '/island' && dest !== '/') return
    close()
    quiet()
    machine.act('GUIDING', 'focused', 1850, 5)
    const index = sites.findIndex((s) => s.path === dest)
    driving = true
    if (
      index >= 0 &&
      !reduced() &&
      (tour.active || S.live) &&
      !url.includes('?')
    ) {
      nextStop = dest
      visit(index, false)
    } else {
      nextStop = ''
      go(url)
    }
    driving = false
  }
  function updateTour() {
    itinerary.hidden = !tour.active
    if (!tour.active) {
      itinerary.classList.remove('folded')
      machine.act('RETURNING', 'goodbye', 2400, 6)
      return
    }
    quiet()
    itinerary.innerHTML = `<button aria-label="Toggle tour details" data-action="fold">↕</button><small>MOCHI · ${tour.progress} · ${tour.playing ? 'Autoplay' : 'Paused'}</small><p aria-live="polite"></p><div>${b('Previous', 'prev')}${b(tour.playing ? 'Pause' : 'Continue', 'pause')}${b('Next', 'next')}${b('Skip intro', 'skip')}${b('End tour', 'end')}${b('Return to start', 'return')}</div>`
    itinerary.querySelector('p').textContent = tour.stop[1]
    if (tour.playing && !nextStop) voice.say(tour.stop[1])
  }
  function pause() {
    if (tour.playing) {
      tour.pause()
      updateTour()
    }
  }
  function close() {
    serial++
    mode = ''
    panel.hidden = true
    panel.replaceChildren()
    root.classList.remove('portrait')
    view = pitch = 0
    voice.stop()
    itinerary.hidden = !tour.active
  }
  function hide() {
    prefs.enabled = false
    save()
    quiet()
    close()
    if (tour.active) tour.end(false)
    flight?.detach()
    restore.hidden = false
    robot.hidden = true
    restore.focus()
  }
  function open(page = 'menu') {
    if (document.pointerLockElement) document.exitPointerLock()
    pause()
    close()
    quiet()
    mode = page
    itinerary.hidden = true
    panel.hidden = false
    panel.dataset.page = page
    let content = ''
    if (page === 'menu')
      content = `<div class="choices-mini">${Object.entries(actions)
        .map(([title, key]) => b(title, key))
        .join('')}</div>`
    if (page === 'talk') {
      content = `<p id="answer" aria-live="polite" tabindex="0"></p><div id="answer-link"></div><form><label for="question">Ask about Shivam’s work</label><div><input autocomplete="off" maxlength="240" required id="question" placeholder="Does he know Python?"><button>Ask</button></div></form>`
    }
    if (page === 'tours')
      content =
        Object.keys(tours)
          .map((n) => b(n, 'tour-' + n))
          .join('') +
        '<p>Use Continue for autoplay. Each stop lasts about 12 seconds.</p>'
    if (page === 'prefs') {
      content = Object.entries(labels)
        .map(
          ([key, title]) =>
            `<label>${title}<input data-pref="${key}" ${typeof prefs[key] === 'boolean' ? 'type="checkbox" ' + (prefs[key] ? 'checked' : '') : 'type="range" min="' + (key === 'duration' ? 3 : 0) + '" max="' + (key === 'duration' ? 30 : 1) + '" step="' + (key === 'duration' ? 1 : 0.05) + '" value="' + prefs[key] + '"'}></label>`,
        )
        .join('')
    }
    if (page === 'portrait' && !enabled()) {
      open('prefs')
      return
    }
    if (page === 'portrait') {
      root.classList.add('portrait')
      content = `<label>Turn<input type="range" min="-180" max="180" value="0" id="turn"></label><label>Tilt<input type="range" min="-65" max="65" value="0" id="tilt"></label><label>Expression<select id="emotion">${['normal', 'happy', 'excited', 'curious', 'thinking', 'confused', 'sleepy', 'sleeping', 'surprised', 'proud', 'shy', 'focused', 'wave', 'goodbye'].map((x) => '<option>' + x + '</option>').join('')}</select></label>`
      pose = 'normal'
    }
    panel.innerHTML = `<div class="cap"><strong>Mochi</strong>${page === 'menu' ? '' : b('Menu', 'menu')}<button data-action="close" aria-label="Close Mochi">×</button></div>${content}`
    if (page === 'talk') {
      updateAnswer()
      $('form').onsubmit = async (e) => {
        e.preventDefault()
        const m = $('#question').value.trim()
        if (!m) return
        $('#question').value = ''
        if (/\btour\b/i.test(m)) {
          const name = Object.keys(tours).find((n) =>
            m.toLowerCase().includes(n.split(' ')[0].toLowerCase()),
          )
          if (name) tour.start(name, prefs.auto)
          else open('tours')
          return
        }
        if (/^(where am i|explain this location)\??$/i.test(m)) {
          answer = description()
          responsePath = ''
          updateAnswer()
          return
        }
        const id = ++serial
        machine.act('THINKING', 'thinking', 2600, 6)
        $('#answer').textContent = 'Let me check…'
        const [r] = await Promise.all([
          ask(m, path),
          new Promise((resolve) => setTimeout(resolve, reduced() ? 0 : 550)),
        ])
        if (id !== serial) return
        answer = r.answer
        responsePath = r.path
        if (r.move) {
          travel(r.path)
          return
        }
        machine.act(
          'RESPONDING',
          r.id === 'unknown' ? 'confused' : 'happy',
          2100,
          6,
        )
        updateAnswer()
        voice.say(answer)
      }
      $('#question').focus()
    } else panel.querySelector('button')?.focus({ preventScroll: true })
  }
  function updateAnswer() {
    $('#answer').textContent =
      answer ||
      'Hi! I’m Mochi. Ask about projects, skills, research or a destination.'
    const links = $('#answer-link')
    links.replaceChildren()
    if (responsePath) {
      const a = document.createElement('a')
      a.href = responsePath
      a.textContent = responsePath.startsWith('/')
        ? 'Visit destination →'
        : 'Open GitHub ↗'
      if (!responsePath.startsWith('/')) {
        a.target = '_blank'
        a.rel = 'noopener'
      }
      links.append(a)
    }
  }
  root.oninput = (e) => {
    const input = e.target,
      key = input.dataset.pref
    if (key) {
      prefs[key] = input.type === 'checkbox' ? input.checked : +input.value
      save()
      if (!prefs.enabled) hide()
      if (!prefs.voice) voice.stop()
    }
    if (input.id === 'turn') view = (+input.value * Math.PI) / 180
    if (input.id === 'tilt') pitch = (+input.value * Math.PI) / 180
    if (input.id === 'emotion') pose = input.value
  }
  robot.onpointerenter = () => machine.act('OBSERVING', 'curious', 1050, 1)
  robot.onclick = () => {
    const now = performance.now()
    hits = now - previous < 1700 ? hits + 1 : 1
    previous = now
    machine.act(
      'CELEBRATING',
      hits % 3 === 0 ? 'surprised' : hits % 3 === 2 ? 'excited' : 'happy',
      1440,
      6,
    )
    if (!mode) open()
  }
  restore.onclick = () => {
    prefs.enabled = true
    save()
    machine.act('GREETING', 'wave', 2100, 6)
    open()
  }
  root.onclick = (e) => {
    const key = e.target.closest('[data-action]')?.dataset.action
    if (!key) return
    if (key === 'fold') {
      itinerary.classList.toggle('folded')
      return
    }
    if (key.startsWith('/')) travel(key)
    else if (key.startsWith('tour-')) tour.start(key.slice(5), prefs.auto)
    else if (key === 'close') {
      close()
      robot.focus()
    } else if (key === 'quiet') quiet()
    else if (key === 'explain') {
      answer = description()
      responsePath = ''
      open('talk')
      voice.say(answer)
    } else if (key === 'hide') hide()
    else if (key === 'next' || key === 'prev')
      tour.step(key === 'next' ? 1 : -1)
    else if (key === 'pause') {
      if (tour.playing) tour.pause()
      else tour.play()
      updateTour()
    } else if (key === 'skip') {
      S.skipTravel?.()
      if (!nextStop) tour.step(1)
    } else if (key === 'end' || key === 'return') {
      nextStop = ''
      tour.end(key === 'return')
      say('Thanks for exploring with me!')
    } else open(key)
  }
  function onRoute(to) {
    const manual = !driving && to !== nextStop
    if (to === nextStop || (manual && !driving)) nextStop = ''
    if (manual) pause()
    close()
    quiet()
    if (
      tour.active &&
      tour.playing &&
      !manual &&
      !driving &&
      tour.stop[0].split('?')[0] === to
    )
      voice.say(tour.stop[1])
    clearTimeout(arriveTimer)
    clearTimeout(readyTimer)
    path = to
    location = S.live ? 'outside' : locations[to]?.kind
    product = locations[to]?.product || featured
    const first = !visited.has(to)
    visited.add(to)
    if (!prefs.enabled) return
    function arrive() {
      if (S.intro || document.querySelector('#load')) {
        arriveTimer = setTimeout(arrive, 240)
        return
      }
      if (!greeted && S.live && !tour.active) {
        greeted = true
        machine.act('BOOTING', 'sleeping', 850, 2)
        readyTimer = setTimeout(() => {
          if (mode || tour.active) return
          machine.act('GREETING', 'wave', 2300, 3)
          if (prefs.intro)
            say('Hi! I’m Mochi. Want to explore Shivam’s island?')
        }, 880)
      } else if (!tour.active) {
        const expression =
          {
            book: 'sleepy',
            chip: 'focused',
            foundry: 'curious',
            career: 'goodbye',
            lab: 'focused',
            core: 'proud',
            signal: 'curious',
            mission: 'focused',
            pavilion: 'wave',
          }[location] || 'excited'
        machine.act(S.live ? 'RETURNING' : 'GREETING', expression, 2450, 2)
        if (
          first &&
          prefs.intro &&
          prefs.context &&
          ['foundry', 'pavilion', 'career'].includes(location)
        )
          say(description())
      }
    }
    arriveTimer = setTimeout(arrive, 420)
  }
  window.addEventListener('arena-cue', (e) => {
    if (!S.game) return
    const mood =
      S.game === 'racing' && e.detail.text.startsWith('Go!')
        ? 'wave'
        : e.detail.mood
    machine.act(
      mood === 'happy' || mood === 'proud'
        ? 'CELEBRATING'
        : mood === 'thinking'
          ? 'THINKING'
          : 'OBSERVING',
      mood,
      1850,
      4,
    )
  })
  window.addEventListener('inspect-object', (e) => {
    if (e.detail) {
      quiet()
      machine.act('INSPECTING', 'focused', 2400, 3)
    }
  })
  window.addEventListener('simulation', () => {
    const now = performance.now()
    if (now - lastSim > 3700) {
      machine.act('CELEBRATING', 'excited', 1300, 4)
      lastSim = now
    }
  })
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.code === 'Escape' && mode) {
        e.preventDefault()
        close()
        robot.focus()
        return
      }
      if (
        e.code === 'KeyJ' &&
        !e.repeat &&
        !e.target.closest('input,textarea,select')
      ) {
        e.preventDefault()
        if (!prefs.enabled) restore.click()
        else if (mode) close()
        else open()
      }
    },
    true,
  )
  for (const event of ['pointerdown', 'keydown', 'wheel', 'pointermove'])
    window.addEventListener(
      event,
      (e) => {
        machine.wake()
        if (event === 'pointermove') {
          gaze[0] = (2 * e.clientX) / innerWidth - 1
          gaze[1] = 1 - (2 * e.clientY) / innerHeight
        }
        if (
          (event === 'wheel' ||
            event === 'pointerdown' ||
            (event === 'keydown' && e.code !== 'Tab')) &&
          !root.contains(e.target)
        )
          pause()
      },
      { passive: true, capture: true },
    )
  function tick(now) {
    requestAnimationFrame(tick)
    const reduce = reduced(),
      world = S.live && S.mode === 1
    if (document.hidden) return
    if (now - last < (world ? 16 : reduce ? 93 : S.quality === 0 ? 56 : 32))
      return
    const dt = Math.min((now - last) / 1000, 0.075)
    last = now
    root.hidden =
      !!document.querySelector(
        '#ui[hidden],.no-hud,.drawer:not([hidden]),#load',
      ) || !!S.intro
    if (root.hidden || !enabled()) {
      flight?.detach()
      robot.hidden = true
      restore.hidden = root.hidden
      const title = prefs.enabled ? 'Talk to Mochi' : 'Restore Mochi'
      if (restore.textContent !== title) restore.textContent = title
      if (!enabled() && flight) {
        flight.dispose()
        flight = null
        delete robot.dataset.scene
      }
      return
    }
    restore.hidden = true
    robot.hidden = false
    if (!flight) {
      if (!pending) {
        pending = true
        import('./navigation')
          .then((m) => {
            if (
              !canvas.getContext('webgl2', {
                alpha: true,
                antialias: true,
                powerPreference: 'low-power',
              })
            )
              throw Error('Text guide')
            flight = m.companionFlight(canvas, S, robot)
          })
          .catch(() => {
            failed = true
          })
          .finally(() => (pending = false))
      }
      return
    }
    const state = machine.read(
      now,
      prefs.idle,
      world,
      tour.active,
      mode === 'talk',
    )
    const portrait = mode === 'portrait'
    const watching = !reduce && state.state === 'OBSERVING'
    const sceneKey = [
      path,
      S.quality,
      S.hour,
      S.inspection,
      mode,
      tour.active,
      bubble.hidden,
      innerWidth,
      innerHeight,
      prefs.follow,
      S.dock?.x,
      S.dock?.y,
    ].join('/')
    if (
      !portrait &&
      reduce &&
      robot.dataset.emotion === state.mood &&
      robot.dataset.scene === sceneKey &&
      !world &&
      robot.dataset.flight !== 'following'
    )
      return
    robot.dataset.scene = sceneKey
    robot.dataset.state = state.state
    robot.dataset.emotion = portrait ? pose : state.mood
    flight.draw(
      {
        mood: robot.dataset.emotion,
        watching,
        location,
        gaze:
          portrait || reduce
            ? [0, 0]
            : watching
              ? [Math.cos(now / 1300), location === 'outside' ? 0.7 : -0.28]
              : gaze,
        reduce,
        still: !prefs.idle && state.state === 'IDLE',
        followMode: prefs.follow && !mode && !tour.active && bubble.hidden,
        intensity: prefs.intensity,
        menu: !!mode,
        tour: tour.active,
        guiding: !!nextStop,
        text: !bubble.hidden,
        showcase: portrait,
        view,
        pitch,
      },
      dt,
    )
  }
  requestAnimationFrame(tick)
  return { onRoute, open }
}
