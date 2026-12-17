import { workshop } from '../innovation/workshop'
import * as T from 'three'
import { featured } from '../catalog'
export function showrooms(K, p, l, items) {
  const {
    box,
    ball,
    mesh,
    cyl,
    rod,
    group,
    pick,
    wood,
    oak,
    brass,
    sea,
    cream,
    metal,
    label,
    computer,
    desk,
    plant,
    book,
    lamp,
  } = K
  const glow = new T.MeshBasicMaterial({ color: 0xffecba })
  const glass = new T.MeshPhongMaterial({
    color: 0x9ddde3,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    shininess: 80,
    specular: 0xffffff,
  })
  const ring = (g, x, y, z, r, d, color) => {
    const o = mesh(g, new T.TorusGeometry(r, d, 8, 64), color, x, y, z)
    o.rotation.x = Math.PI / 2
    return o
  }
  const plaque = (g, i, w = 1, y = 0.67, z = 0.45) =>
    label(g, 0, y, z, w, 0.16, items[i].name, '', '#183039', '#ffdf9d')
  function terminal(x, z, a, i, title, sub) {
    const g = pick(group(p, x, 0, z, a), i, null, 2.15)
    const top = desk(g, 0, 0, 1.35, 0.86)
    const monitor = computer(top, 0, -0.16, title, sub)
    plaque(g, i, 1.12, 0.69, 0.437)
    return monitor
  }
  function frame(g, x, y, z, w, h) {
    box(g, x, y, z, w + 0.14, h + 0.14, 0.1, oak, 0.04)
    box(g, x, y, z + 0.044, w + 0.05, h + 0.05, 0.06, brass)
    box(g, x, y, z + 0.08, w, h, 0.05, cream)
  }
  for (const side of [-1, 1]) {
    for (let j = -2; j < 3; j++) {
      cyl(p, side * 2, 3.41, j * 1.34, 0.145, 0.12, metal)
      cyl(p, side * 2, 3.34, j * 1.34, 0.126, 0.022, glow)
    }
    plant(p, side * 3.21, 0, -2.29, 1.52)
  }
  if (l.kind === 'pavilion') {
    const product = l.product || featured,
      accent = new T.Color(product.brand).getHex()
    // The launch stage, slatted timber proscenium and suspended light canopy.
    cyl(p, 0, 0.056, -1.34, 2.21, 0.11, metal, 2.28, 80)
    cyl(p, 0, 0.127, -1.34, 2.15, 0.05, 0xe1d5ba, 2.16, 80)
    ring(p, 0, 0.12, -1.34, 2.19, 0.017, glow)
    for (const r of [2.12, 2.23]) ring(p, 0, 3.26, -1.08, r, 0.065, brass)
    ring(p, 0, 3.2, -1.08, 2.17, 0.043, glow)
    for (let j = -17; j <= 17; j++) {
      const a = j * 0.049,
        x = 3.86 * Math.sin(a),
        z = -3.86 * Math.cos(a)
      box(
        p,
        x,
        1.89,
        z,
        0.091,
        3.74,
        0.135,
        j % 4 === 0 ? brass : wood,
      ).rotation.y = -a
    }
    const reveal = pick(group(p, 0, 1.78, -2.68), 0)
    box(reveal, 0, 0, 0, 3.86, 2.29, 0.17, metal, 0.085)
    box(reveal, 0, -1.08, 0.09, 3.63, 0.034, 0.02, accent)
    label(
      reveal,
      0,
      1.31,
      0,
      3.66,
      0.31,
      product.name,
      '',
      '#153136',
      '#fff3cf',
    )
    const monitor = terminal(
      -1.84,
      -0.24,
      0.42,
      1,
      product.name,
      'INTERACTIVE PREVIEW',
    )
    const screen = (g, w, h, y, z) => {
      if (!product.screenshots.length && !product.logo) {
        label(g, 0, y, z, w, h, product.name, product.shortDescription)
        return
      }
      const tex = new T.TextureLoader().load(
        product.screenshots[0]?.[0] || product.logo,
      )
      tex.colorSpace = T.SRGBColorSpace
      tex.anisotropy = 4
      const panel = mesh(
        g,
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ map: tex }),
        0,
        y,
        z,
      )
      panel.castShadow = false
    }
    screen(reveal, 3.64, 2.047, 0, 0.09)
    screen(monitor, 0.9, 0.506, 0.44, 0.042)
    const table = pick(group(p, 0, 0, 0.24), 2, null, 2.75)
    cyl(table, 0, 0.44, 0, 0.48, 0.88, oak, 0.64, 48)
    for (let j = 0; j < 28; j++) {
      const a = (j * Math.PI) / 14
      rod(
        table,
        [0.654 * Math.sin(a), 0, 0.654 * Math.cos(a)],
        [0.49 * Math.sin(a), 0.87, 0.49 * Math.cos(a)],
        0.022,
        wood,
      )
    }
    cyl(table, 0, 0.91, 0, 1.015, 0.135, metal, 1, 64)
    ring(table, 0, 0.946, 0, 1.01, 0.019, brass)
    ring(table, 0, 0.98, 0, 0.91, 0.009, glow)
    const nodes = product.architecture.map(([name], i, all) => {
      const x = (i / Math.max(1, all.length - 1) - 0.5) * 1.48
      const dot = ball(
        table,
        x,
        1.106,
        0,
        0.064,
        0.064,
        0.064,
        new T.MeshStandardMaterial({ color: accent }),
      )
      dot.userData.dynamic = true
      cyl(table, x, 1.028, 0, 0.072, 0.096, brass)
      if (i)
        rod(
          table,
          [x - 1.48 / (all.length - 1), 1.106, 0],
          [x, 1.106, 0],
          0.012,
          glow,
        )
      return dot
    })
    label(table, 0, 0.808, 1.038, 1.08, 0.18, 'Signal path', 'SELECT TO TRACE')
    label(
      table,
      0,
      1,
      0.44,
      1.21,
      0.18,
      product.architecture[0][0] + '   →   ' + product.architecture.at(-1)[0],
    ).rotation.x = -Math.PI / 2
    let current = 0
    K.simulate = (d) => {
      if (Number.isInteger(d.stage)) current = d.stage
    }
    K.animations.push((t, s) =>
      nodes.forEach((o, i) => {
        const active =
          (s === 2 ? current : Math.floor(t * 1.4) % nodes.length) === i
        o.scale.setScalar(active ? 0.088 : 0.059)
        o.material.emissive.setHex(active ? 0xffad43 : 0)
      }),
    )
    const story = pick(group(p, -2.59, 0.31, -1.51, 0.65), 3)
    box(story, 0, 0.21, 0, 0.09, 1.03, 0.1, oak)
    frame(story, 0, 1.61, 0, 1.15, 1.88)
    label(
      story,
      0,
      2.12,
      0.111,
      1.11,
      0.56,
      '01   /   Purpose',
      product.category,
      '#efe2c9',
      '#113637',
    )
    for (let j = 0; j < 17; j++)
      box(
        story,
        (j - 8) * 0.055,
        1.52,
        0.121,
        0.029,
        0.12 + 0.36 * Math.abs(Math.cos(j * 0.71)),
        0.027,
        j % 2 ? accent : sea,
      )
    label(story, 0, 0.99, 0.111, 1.09, 0.24, product.shortDescription)
    terminal(
      2.22,
      -1.73,
      -0.69,
      4,
      'Evidence',
      product.metrics.length + '   /   RECORDED METRICS',
    )
    const journal = group(p, 1.74, 0, -0.16, -0.44)
    const top = desk(journal, 0, 0, 1.28, 0.84)
    const log = book(top, 0.19, 0, 0.04, 'Field notes', accent)
    pick(journal, 5, log.userData.open, 2)
    lamp(top, -0.42, 0, -0.24).scale.setScalar(0.74)
    plaque(journal, 5, 1.14, 0.68, 0.425)
    terminal(3.16, -0.48, -1, 6, 'Source', 'CODE   /   LINKS')
    for (const a of [-1, 1]) plant(p, 3.52 * a, 0, 0.82, 1.15)
  } else workshop(K, p)
}
