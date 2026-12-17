import { config, featured } from './catalog'
import { link } from './portfolio'
import { actions, Timeline } from './records'
const buttons = (links) =>
  actions(
    ...(links || []).map(([label, url]) =>
      url.startsWith('https:')
        ? `<a target="_blank" rel="noopener noreferrer" href="${url}">${label} ↗</a>`
        : link(url, label),
    ),
  )
const record = (name, body, setup, style = 'screen') => ({
  name,
  body,
  setup,
  style,
})
function preview(el, images, video) {
  if (video)
    el.insertAdjacentHTML(
      'beforeend',
      `<video controls preload="none" src="${video}"></video>`,
    )
  if (!images.length) return
  const f = document.createElement('figure')
  f.className = 'gallery'
  f.innerHTML =
    '<div><img></div><figcaption aria-live="polite"></figcaption><button>Previous</button><button>Next</button><button>Zoom</button><button>Fullscreen</button>'
  el.append(f)
  const img = f.querySelector('img'),
    caption = f.querySelector('figcaption'),
    [prev, next, zoom, full] = f.querySelectorAll('button')
  let i = 0
  function show(n) {
    i = (n + images.length) % images.length
    img.src = images[i][0]
    img.alt = images[i][1]
    caption.textContent = i + 1 + ' / ' + images.length + ' · ' + img.alt
    img.classList.remove('zoomed')
  }
  prev.onclick = () => show(i - 1)
  next.onclick = () => show(i + 1)
  zoom.onclick = () => img.classList.toggle('zoomed')
  full.onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (document.fullscreenEnabled)
      await f.requestFullscreen().catch(() => f.classList.toggle('wide'))
    else f.classList.toggle('wide')
  }
  if (video && config.presentationMode === 'video') el.append(f)
  else el.prepend(f)
  show(0)
}
export function pavilionRecords(p = featured) {
  const gallery = (el) =>
    preview(el.querySelector('.preview'), p.screenshots, p.video)
  const links = buttons(
    p.links.filter(
      ([name]) => config.enableLivePreview || name !== 'Open live application',
    ),
  )
  return [
    record(
      p.name,
      `${p.logo ? '<img class="product-logo" alt="" width="80" src="' + p.logo + '">' : ''}<small>${p.status} · ${p.category}</small><p>${p.fullDescription}</p><div class="preview"></div>${link(p.original, 'Explore project room')}`,
      gallery,
    ),
    record(
      'Application preview',
      `<div class="preview"></div><p>${p.screenshots.length ? 'Original application captures. On-screen promotional figures have no independent evaluation here.' : 'Explore the working simulation and source below.'}</p>${links}`,
      gallery,
    ),
    record(
      'Architecture table',
      `<button id="level">Technical detail</button><button id="runflow">Replay sequence</button><ol class="flow">${p.architecture.map(([name], i) => `<li><button data-step="${i}">${name}</button></li>`).join('')}</ol><p aria-live="polite" id="detail"></p>`,
      (el, scene) => {
        let step = 0,
          technical = false,
          timer
        const nodes = el.querySelectorAll('[data-step]'),
          level = el.querySelector('#level')
        function show(n) {
          step = n
          nodes.forEach((b, i) => b.setAttribute('aria-pressed', i === n))
          el.querySelector('#detail').textContent =
            p.architecture[n][technical ? 2 : 1]
          scene()?.simulate({ stage: n })
        }
        nodes.forEach(
          (b, i) =>
            (b.onclick = () => {
              clearInterval(timer)
              show(i)
            }),
        )
        level.onclick = () => {
          technical = !technical
          level.textContent = technical
            ? 'Simple explanation'
            : 'Technical detail'
          show(step)
        }
        el.querySelector('#runflow').onclick = () => {
          clearInterval(timer)
          show(0)
          timer = setInterval(() => {
            if (!nodes[0].isConnected || step === nodes.length - 1)
              clearInterval(timer)
            else show(step + 1)
          }, 1550)
        }
        show(0)
        return () => clearInterval(timer)
      },
    ),
    record(
      'Problem & solution',
      Timeline(
        ['Problem', p.problem],
        ['Who benefits', p.audience],
        ...p.features.map((f, i) => ['0' + (i + 1), f]),
      ),
      null,
      'paper',
    ),
    record(
      'Results & limits',
      Timeline(
        ...p.metrics.map(([name, value, unit]) => [name, value + ' · ' + unit]),
        ...p.limitations.map((s) => ['Limit', s]),
      ) + links,
    ),
    record(
      'Development journal',
      p.developmentHistory
        .map(
          ([title, note, url], i) =>
            `<details ${i ? '' : 'open'}><summary>${i + 1} · ${title}</summary><p>${note}</p>${url ? buttons([['View revision', url]]) : ''}</details>`,
        )
        .join(''),
      null,
      'paper',
    ),
    record(
      'Source workstation',
      `<p>${p.technologies.join(' · ')}</p>${links}`,
    ),
  ]
}
