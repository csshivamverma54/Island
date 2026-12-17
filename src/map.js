import { base, sites, roads, river } from './geo'
import { locations } from './locations'
function LocationMarker(s, i) {
  return `<button aria-label="${s.name}" data-index="${i}" title="${locations[s.path].name}" style="left:${50 + s.x / 2.1}%;top:${50 + s.z / 1.8}%">${i + 1}</button>`
}
export function chart(root, S, visit, host) {
  host.innerHTML =
    '<div class="chart"><canvas width="630" height="540" aria-label="Topographic map, north up. Orange arrow marks your last walking position."></canvas></div><small class="readout" aria-live="polite">▲ Your position · Select a station</small>'
  root.innerHTML =
    '<p>Pick a marker for a flyover, enter a station directly or walk to its door.</p>' +
    sites
      .map(
        (s, i) =>
          `<div class="row"><a class="destination" href="${s.path}"><small>${locations[s.path].number}</small><span>${locations[s.path].name}<em>${locations[s.path].sector} · ${locations[s.path].description}</em></span></a><button data-walk="${i}" aria-label="Walk here, station ${i + 1}">Walk here</button></div>`,
      )
      .join('')
  let wrap = host.firstChild,
    c = wrap.firstChild.getContext('2d')
  c.translate(315, 270)
  c.scale(3, 3)
  for (let x = -105; x < 105; x += 0.66)
    for (let z = -90; z < 90; z += 0.66) {
      let y = base(x, z)
      c.fillStyle =
        y < 0
          ? '#124555'
          : y < 2
            ? '#eacb91'
            : 'hsl(152 30% ' + (31 + y * 0.82 - (y % 4 < 0.6 ? 6 : 0)) + '%)'
      c.fillRect(x, z, 0.7, 0.7)
    }
  c.strokeStyle = '#fff1c5'
  c.lineWidth = 1
  c.beginPath()
  for (let [[x, z], [u, v]] of roads) {
    c.moveTo(x, z)
    c.lineTo(u, v)
  }
  c.stroke()
  c.strokeStyle = '#67e8fc'
  c.lineWidth = 3
  c.beginPath()
  for (let z = -12; z < 58; z++) c.lineTo(river(z), z)
  c.stroke()
  sites.forEach((s, i) => {
    wrap.insertAdjacentHTML('beforeend', LocationMarker(s, i))
    const b = wrap.lastChild,
      row = root.querySelectorAll('.row')[i]
    b.onfocus =
      b.onpointerenter =
      row.onpointerenter =
      row.onfocusin =
        () => {
          host.lastChild.textContent =
            locations[s.path].number +
            ' / ' +
            locations[s.path].name +
            ' · ' +
            s.name
          wrap.querySelector('.lit')?.classList.remove('lit')
          b.classList.add('lit')
        }
    b.onclick = () => visit(i, false)
  })
  let [x, z, a] = S.position || [5, 59, 0]
  c.translate(x, z)
  c.rotate(a)
  c.fillStyle = '#ff7334'
  c.strokeStyle = 'white'
  c.lineWidth = 0.65
  c.beginPath()
  c.moveTo(0, -5)
  c.lineTo(3, 3)
  c.lineTo(0, 2)
  c.lineTo(-3, 3)
  c.closePath()
  c.fill()
  c.stroke()
  root.onclick = (e) => {
    let d = e.target.dataset
    if (d.walk != null) visit(+d.walk, true)
    if (d.index != null) visit(+d.index, false)
  }
}
