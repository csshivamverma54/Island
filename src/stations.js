import { pavilionRecords } from './exhibition'
import { foundryRecords, initialArea } from './innovation/records'
import { games } from './arena/list'
import { featured } from './catalog'
import './stations.css'
import { sites } from './geo'
import { chart } from './map'
import { project, score, link, experience } from './portfolio'
import {
  records,
  actions,
  gh,
  linkedin,
  email,
  download,
  openPDF,
  pdf,
  profile,
  demo,
  projects,
  credentials,
} from './records'
import { locations, icon } from './locations'

const back =
  '<a href="/island" class="return">' + icon('back') + 'Return to island</a>'
const terminal =
  '<section id="experiment"><small role="status">Preparing experiment…</small></section>'
const rec = (name, body, style = 'paper') => ({ name, body, style })
const go = (name, path) => ({ name, path })
const contact = actions(
  gh,
  linkedin,
  link('mailto:' + email, email),
  link('/resume', 'Résumé'),
)
const recordsFor = (k) => {
  const about = records['/about'],
    gesture = records[project]
  const station = (name, id) => ({
    ...rec(
      name,
      terminal +
        (k === 'model' && id >= 8
          ? projects[id - 6].body
          : k === 'score'
            ? records[score][0].body
            : ''),
      'screen',
    ),
    id,
  })
  const experiments = [
    'Forward propagation',
    'Linear regression',
    'K-means clustering',
    'Decision boundary',
    'Gradient descent',
    'Activation functions',
    '3D scatter plot',
  ]
  return (
    {
      arena: [
        ...games.map(([id, title]) => go(title, '/arena/' + id)),
        go('Learning lab', '/playground?demo=0'),
      ],
      core: [
        about[0],
        rec('Field journal', about[2].body + about[3].body),
        go('Research library', '/education'),
        go('Project directory', '/projects'),
        go('GestureBridge', project),
        rec(
          'Research board',
          about[2].body + actions(link('/skills', 'Tools')),
          'board',
        ),
        go('Contact radio', '/contact'),
        rec('Balcony', '', 'view'),
      ],
      lab: projects.map((p) => ({ ...p, style: 'exhibit' })),
      hand: [
        station('Gesture playback', 7),
        ...gesture,
        rec(
          'Capture pipeline',
          '<p>Illustrative sequence · No webcam access</p><ol class="pipeline">' +
            [
              'Camera frame',
              'MediaPipe landmarks',
              'Keypoint sequence',
              'PyTorch classification',
              'Sentence builder',
              'Text & speech',
            ]
              .map((x) => '<li>' + x + '</li>')
              .join('') +
            '</ol>' +
            actions(
              link(demo, 'Live demo'),
              link(
                'https://github.com/csshivamverma54/GestureBridge',
                'GitHub',
              ),
            ),
          'screen',
        ),
      ],
      score: [
        station('Predict a score', 1),
        station('Scatter plot', 6),
        rec('Training notes', records[score][0].body),
        rec('Residual error', records[score][1].body),
      ],
      chip: records['/skills'].map((r, i) => ({
        ...r,
        style: 'screen',
        body:
          r.body +
          (i === 1
            ? '<p>Python, NumPy and pandas supported the Netflix analysis. I used Matplotlib and Seaborn to explore the catalog.</p>'
            : i === 5
              ? '<p>Matplotlib and Seaborn · Netflix title analysis</p>'
              : i === 6
                ? '<p>IBM watsonx · IBM SkillsBuild, 2026</p>'
                : ''),
      })),
      book: [...credentials, go('Experience gallery', '/experience')],
      mission: [
        rec('Academic record', credentials[0].body),
        rec('Certification', credentials[1].body),
        rec(
          'TechTatva',
          '<p>Hackathon participant in 2025. Data Science & ML volunteer in 2026, supporting over 100 participants.</p>',
        ),
        go('Projects', '/projects'),
        rec('IBM SkillsBuild', credentials[2].body),
        rec(
          'AI/ML Engineering Intern',
          '<p>October 2026 – Present</p><p>' +
            experience +
            '</p>' +
            records['/experience']
              .map(
                (x) =>
                  '<h3>' + x.name + '</h3>' + x.body.split('<p>Employer')[0],
              )
              .join(''),
        ),
      ],
      model: [
        ...experiments.map(station),
        station('Netflix EDA', 8),
        station('Sales analytics', 9),
      ],
      signal: [
        rec('Radio', contact, 'screen'),
        rec('Envelope', link('mailto:' + email, email)),
        rec('Compose email', ContactForm(), 'screen'),
        rec('Directory', actions(gh, linkedin)),
        rec('Ocean view', '', 'view'),
        rec(
          'Beacon',
          '<p>The rotating lens sweeps a beam across the water.</p>',
        ),
      ],
      career: [
        rec(
          'Portfolio folder',
          actions(openPDF, download) +
            '<iframe title="Shivam Verma résumé" src="' +
            pdf +
            '"></iframe>',
          'document',
        ),
        go('Quick Portfolio', '/quick'),
        go('Contact', '/contact'),
        rec('Helipad terrace', '', 'view'),
      ],
      settings: [
        rec('Preferences', '<div id="preferences"></div>', 'screen'),
        go('Island map', '/map'),
        go('Field guide', '/menu'),
      ],
      guide: [
        ...sites.map((s) => go(s.name, s.path)),
        go('Map', '/map'),
        go('Settings', '/settings'),
        go('Score studio', score),
        go('Quick Portfolio', '/quick'),
      ],
    }[k] || []
  )
}
function IslandDirectory() {
  return (
    sites
      .map(
        (s) =>
          `<a class="destination" href="${s.path}">${icon(locations[s.path].kind)}<span>${s.name}<em>${locations[s.path].description}</em></span>↗</a>`,
      )
      .join('') +
    actions(
      link('/featured', featured.name),
      link(score),
      link('/map'),
      link('/settings'),
      link('/quick', 'Quick Portfolio'),
    )
  )
}
const ContactForm = () => `<form class="console" novalidate>
<label>Name<input name="sender" autocomplete="name" maxlength="80" required></label>
<label>Email<input name="email" autocomplete="email" type="email" required maxlength="160"></label>
<label>Message<textarea name="message" rows="3" maxlength="900" required></textarea></label>
<button class="primary" type="submit">Open email draft ↗</button>
<p role="status">Review and send in your email app.</p>
<div hidden id="draft"><a>Reopen draft</a> · <button type="button">Copy message</button></div></form>`
function wireForm(form) {
  const status = form.querySelector('[role=status]'),
    submit = form.querySelector('[type=submit]'),
    draft = form.querySelector('#draft')
  let message
  function error(text) {
    status.textContent = text
    status.setAttribute('role', 'alert')
  }
  form.oninput = () => {
    draft.hidden = true
    submit.disabled = false
    status.setAttribute('role', 'status')
    status.textContent = 'Review and send in your email app.'
    form.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid')
  }
  draft.querySelector('button').onclick = async () => {
    try {
      await navigator.clipboard.writeText(message)
      status.textContent = 'Message copied. Send it to ' + email
    } catch {
      error('Copy unavailable. Select the message and email ' + email)
    }
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    if (submit.disabled) return
    for (const field of form.querySelectorAll('input,textarea')) {
      if (!field.value.trim() || !field.validity.valid) {
        field.setAttribute('aria-invalid', 'true')
        error(
          field.type === 'email'
            ? 'Enter a valid email address.'
            : 'Enter your ' + field.name.replace('sender', 'name') + '.',
        )
        field.focus()
        return
      }
    }
    const data = new FormData(form)
    message =
      data.get('message').trim() +
      '\n\n' +
      data.get('sender').trim() +
      '\n' +
      data.get('email')
    submit.disabled = true
    status.setAttribute('role', 'status')
    status.textContent = 'Preparing draft…'
    await new Promise((resolve) => requestAnimationFrame(resolve))
    if (!form.isConnected || !submit.disabled) return
    try {
      const a = draft.querySelector('a')
      a.href =
        'mailto:' +
        email +
        '?subject=' +
        encodeURIComponent('Island portfolio · ' + data.get('sender')) +
        '&body=' +
        encodeURIComponent(message)
      draft.hidden = false
      a.click()
      status.textContent =
        'Draft ready. Send it in your email app. If nothing opened, copy the message and email ' +
        email +
        '.'
    } catch {
      error('Could not open a draft. Email ' + email + ' directly.')
      submit.disabled = false
    }
  }
}
export function SecondaryPageShell(
  ui,
  path,
  { S, brand, settings, visit, failed, go: travel },
) {
  const l = locations[path],
    k = l.kind,
    items =
      k === 'pavilion'
        ? pavilionRecords(l.product)
        : k === 'foundry'
          ? foundryRecords(l)
          : recordsFor(k)
  S.indoor = k
  const root = document.createElement('div')
  ui.replaceChildren(root)
  root.className = 'destination-room ' + k
  root.dataset.reduced = S.reduce
  const title = k === 'island' ? 'Shivam Verma — AI/ML Island' : l.site?.name || l.name
  const heading = `<h1 tabindex="-1">${title}</h1>`
  const directory = `<div class="object-list">${items.map((r, i) => `<button data-record="${i}">${r.name} <span>↗</span></button>`).join('')}</div>`
  if (k === 'island' || k === 'map') {
    root.innerHTML = `<div class="corner">${brand}${back}</div><article>${failed ? '<p role="alert">3D unavailable. Explore the portfolio here.</p>' : ''}${heading}
 ${k === 'island' ? `<div class="postcard" role="img" aria-label="Golden-hour aerial view of AI/ML Island"></div>${actions(link('/island', 'Explore Island'), openPDF, download)}${profile()}<button id="print">Print portfolio</button><h2>All destinations</h2>${IslandDirectory()}` : '<div class="atlas"><div id="art"></div><div id="routes"></div></div>'}</article>`
    if (k === 'map')
      chart(root.querySelector('#routes'), S, visit, root.querySelector('#art'))
    else root.querySelector('#print').onclick = () => print()
    return () => {}
  }
  root.innerHTML = `<div id="art"><span role="status">Entering ${title}…</span></div>
 <div class="corner"><div class="place">${icon(k)}${heading}</div><div class="choices"><button data-ambience>Sound</button><a href="/quick" aria-label="Quick Portfolio" title="Quick Portfolio">${icon('profile')}</a><a href="/map" title="Map" aria-label="Map">${icon('map')}</a>${back}</div></div>
 <div class="guidebar"><button class="objects" aria-expanded="false">${icon('guide')}Objects</button><span class="tip">Drag to look around · Select an object</span><button class="discover" aria-pressed="false">Find objects</button>${k === 'career' ? download : ''}</div>
 <aside hidden aria-label="Room objects" class="drawer"><button class="dismiss">Close ×</button><h2>${title}</h2>${directory}${k === 'guide' ? IslandDirectory() : actions(link('/menu', 'Directory'), link('/settings', 'Settings'), link('/quick', 'Quick Portfolio'))}</aside>
 <section class="inspect" hidden aria-label="Inspection"></section>`
  const $ = (s) => root.querySelector(s),
    host = $('#art'),
    panel = $('.inspect'),
    drawer = $('.drawer')
  let scene,
    current = -1,
    hidden = false,
    cleanup,
    generation = 0
  const setDrawer = (value) => {
    drawer.hidden = !value
    $('.objects').setAttribute('aria-expanded', value)
    if (value) drawer.querySelector('[data-record]')?.focus()
    else $('.objects').focus({ preventScroll: true })
  }
  function renderItem(index) {
    const item = items[index],
      id = ++generation
    cleanup?.()
    cleanup = undefined
    current = index
    S.inspection = item?.name || ''
    window.dispatchEvent(
      new CustomEvent('inspect-object', { detail: S.inspection }),
    )
    scene?.focus(index)
    drawer.hidden = true
    $('.objects').setAttribute('aria-expanded', false)
    $('.discover').setAttribute('aria-pressed', false)
    root.classList.toggle('reading', !!item)
    panel.hidden = !item
    if (!item) {
      panel.replaceChildren()
      $('.objects').focus({ preventScroll: true })
      return
    }
    panel.className = 'inspect ' + (item.style || 'paper')
    panel.innerHTML = `<button class="dismiss" aria-label="Close inspection">×</button><h2>${item.name}</h2>${item.body}
 ${k === 'book' ? `<button class="next">Next volume →</button>` : ''}`
    panel.scrollTop = 0
    panel.querySelector('.dismiss').onclick = close
    panel.querySelector('.dismiss').focus({ preventScroll: true })
    if (k === 'book')
      $('.next').onclick = () => {
        history.replaceState(
          { ...history.state, inspection: (index + 1) % 3 },
          '',
        )
        renderItem((index + 1) % 3)
      }
    if ($('#preferences')) {
      settings($('#preferences'))
      $('#preferences').addEventListener('input', (e) => {
        root.dataset.reduced = S.reduce
        if (['weather', 'hour'].includes(e.target.id)) scene?.lighting()
        scene?.resize()
      })
    }
    cleanup = item.setup?.(panel, () => scene)
    if ($('form')) wireForm($('form'))
    const lab = $('#experiment')
    if (lab)
      import('./lab')
        .then((m) => {
          if (id === generation) m.lab(lab, path, item.id)
        })
        .catch(() => {
          lab.innerHTML =
            '<p role="alert">Experiment unavailable. Reload to try again.</p>'
        })
  }
  function select(index) {
    const item = items[index]
    if (!item) return
    if (item.path && k === 'arena' && index < 6 && scene && !S.reduce) {
      scene.focus(index)
      S.sound.cue(139)
      const token = ++generation
      setTimeout(() => {
        if (token === generation && root.isConnected) travel(item.path)
      }, 490)
      return
    }
    if (item.path) {
      travel(item.path)
      return
    }
    history.pushState({ ...history.state, inspection: index }, '')
    renderItem(index)
  }
  function close() {
    if (current >= 0) history.back()
    else setDrawer(false)
  }
  function historyChange() {
    if (location.pathname.replace(/\/$/, '') !== path) return false
    renderItem(history.state?.inspection ?? -1)
    return true
  }
  $('.objects').onclick = () => setDrawer(drawer.hidden)
  $('.dismiss').onclick = close
  $('.discover').onclick = (e) => {
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'
    e.currentTarget.setAttribute('aria-pressed', on)
    scene?.discover(on)
  }
  for (const b of root.querySelectorAll('[data-record]'))
    b.onclick = () => select(+b.dataset.record)
  function key(e) {
    if (
      e.defaultPrevented ||
      e.target.closest('#companion') ||
      document.fullscreenElement
    )
      return
    if (e.code === 'Escape' && (current >= 0 || !drawer.hidden || hidden)) {
      e.preventDefault()
      if (hidden) toggle()
      else close()
      return
    }
    if (e.target.closest('input,textarea,select')) return
    if (e.code === 'KeyH' && current < 0) toggle()
    if (e.code === 'KeyF' && current < 0) $('.discover').click()
    if (e.code === 'Space' && e.target === document.body) scene?.skip()
    if (
      e.key.startsWith('Arrow') &&
      drawer.hidden &&
      !e.target.closest('.inspect')
    )
      scene?.rotate(
        { ArrowLeft: -44, ArrowRight: 44 }[e.key] || 0,
        { ArrowDown: 32, ArrowUp: -32 }[e.key] || 0,
      )
  }
  function toggle() {
    hidden = !hidden
    root.classList.toggle('no-hud', hidden)
    scene?.hide(hidden)
  }
  root.addEventListener('simulation', (e) => {
    scene?.simulate(e.detail)
    window.dispatchEvent(new Event('simulation'))
    if (['data', 'model', 'score'].includes(k)) {
      const r = items.find((r) => r.id === e.detail.id)
      if (r) panel.querySelector('h2').textContent = r.name
    }
  })
  let tap
  root.addEventListener('pointerdown', (e) => {
    scene?.skip()
    tap = hidden ? [e.clientX, e.clientY] : null
  })
  root.addEventListener('pointerup', (e) => {
    if (hidden && tap && Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) < 5)
      toggle()
  })
  document.addEventListener('keydown', key)
  const demoId = new URLSearchParams(location.search).get('demo')
  if (history.state?.inspection != null) renderItem(history.state.inspection)
  else if (k === 'foundry' && initialArea(path) >= 0) select(initialArea(path))
  else if (k === 'pavilion' && location.search.includes('exhibit='))
    select(Number(new URLSearchParams(location.search).get('exhibit')))
  else if (demoId != null) select(items.findIndex((i) => i.id === +demoId))
  import('./world/room')
    .then((m) => {
      if (!root.isConnected) return
      scene = m.room(host, l, S, items, select)
      if (current >= 0) {
        scene.focus(current)
        if (k === 'foundry') {
          cleanup?.()
          cleanup = items[current]?.setup?.(panel, () => scene)
        }
        $('.inspect input[type=range]')?.dispatchEvent(new Event('input'))
      }
    })
    .catch((err) => {
      console.warn('Room unavailable', err)
      host.innerHTML =
        '<p role="alert">3D unavailable. Use Objects to explore this room.</p>'
      if (current === -1) setDrawer(true)
    })
  const dispose = () => {
    S.inspection = ''
    cleanup?.()
    generation++
    scene?.dispose()
    document.removeEventListener('keydown', key)
  }
  dispose.historyChange = historyChange
  return dispose
}
