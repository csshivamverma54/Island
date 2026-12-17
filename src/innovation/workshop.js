import * as T from 'three'
import { studies, drawers } from './records'
export function workshop(K, p) {
  const {
    box,
    cyl,
    ball,
    mesh,
    group,
    pick,
    label,
    wood,
    oak,
    cream,
    brass,
    metal,
    sea,
    red,
    desk,
    rod,
    book,
    plant,
    lamp,
  } = K
  const light = new T.MeshBasicMaterial({ color: 0xffecc4 })
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const rock = mesh(
        p,
        new T.DodecahedronGeometry(1),
        j % 2 ? 0x555647 : 0x727166,
        s * (3.7 - j * 0.25),
        0,
        -3.2 + j * 0.12,
      )
      rock.scale.set(0.84, 1.58 - j * 0.2, 0.58)
      rock.rotation.y = j
      plant(p, s * (3 - j * 0.34), 0, -2.8, 0.95 - j * 0.1)
    }
    rod(p, [s * 3.72, 0, -3.12], [s * 2.4, 3.65, -3.12], 0.083, oak)
    for (let j = -2; j < 3; j++) {
      box(p, 1.65 * s, 3.38, j * 1.32, 1.18, 0.12, 0.13, metal)
      box(p, 1.65 * s, 3.31, j * 1.32, 1.11, 0.025, 0.077, light)
    }
  }
  const board = pick(group(p, -1.98, 1.78, -1.42, 0.41), 0, null, 3.25)
  box(board, 0, 0, 0, 2.35, 1.64, 0.09, oak, 0.035)
  box(board, 0, 0, 0.05, 2.23, 1.52, 0.035, 0x385451)
  for (const s of [-1, 1])
    box(board, s * 0.89, -0.86, -0.08, 0.076, 1.86, 0.073, wood)
  label(
    board,
    0,
    0.593,
    0.077,
    1.88,
    0.152,
    'FIELD NOTES    /    OPEN QUESTIONS',
  )
  studies.forEach((r, j) => {
    const cols = Math.min(3, studies.length),
      rows = Math.ceil(studies.length / cols)
    const card = group(
      board,
      (((j % cols) - (cols - 1) / 2) * 2.12) / cols,
      0.49 - ((Math.floor(j / cols) + 0.5) * 1.17) / rows,
      0.094,
    )
    card.rotation.z = j % 2 ? 0.04 : -0.035
    card.scale.setScalar(Math.min(1, (1 / rows) * 1.11))
    box(card, 0, 0, 0, 0.625, 0.94, 0.014, cream)
    label(
      card,
      0,
      0.287,
      0.012,
      0.606,
      0.205,
      r.category,
      r.status,
      '#f9eac8',
      '#163f43',
    )
    label(card, 0, -0.28, 0.012, 0.6, 0.142, r.title, '', '#f9eac8', '#173a3e')
    for (let k = 0; k < 5; k++) {
      const a = [(k - 2) * 0.11, 0.126 * Math.sin(k * 1.77 + j), 0.018],
        b = [(k - 1) * 0.11, 0.126 * Math.sin((k + 1) * 1.77 + j), 0.018]
      ball(card, ...a, 0.03, 0.031, 0.01, k === j ? red : sea)
      if (k < 4) rod(card, a, b, 0.006, metal)
    }
    ball(card, 0, 0.43, 0.028, 0.031, 0.031, 0.02, red)
    pick(card, 6 + j, (f) => (card.position.z = 0.094 + f * 0.21), 1.57)
  })
  const chamber = pick(group(p, 0.21, 0, -0.58), 1, null, 3.05)
  cyl(chamber, 0, 0.389, 0, 0.638, 0.78, metal, 0.77, 48)
  for (let i = 0; i < 22; i++) {
    const a = (i * Math.PI) / 11
    box(
      chamber,
      0.696 * Math.sin(a),
      0.39,
      0.696 * Math.cos(a),
      0.122,
      0.73,
      0.047,
      oak,
    ).rotation.set(0.14 * Math.cos(a), a, -0.14 * Math.sin(a))
  }
  const glass = new T.MeshPhongMaterial({
    color: 0x97daea,
    specular: 0xffffff,
    transparent: true,
    opacity: 0.105,
    depthWrite: false,
  })
  cyl(chamber, 0, 1.526, 0, 0.724, 1.33, glass, 0.724, 48).castShadow = false
  for (const y of [0.8, 2.19]) {
    cyl(chamber, 0, y, 0, 0.782, 0.144, metal, 0.782, 64)
    for (let s of [-1, 1])
      cyl(
        chamber,
        0,
        y + 0.063 * s,
        0,
        0.785,
        0.02,
        y > 2 ? light : brass,
        0.785,
        64,
      )
  }
  for (const s of [-1, 1])
    rod(chamber, [s * 0.73, 0.825, 0], [s * 0.73, 2.19, 0], 0.034, brass)
  label(chamber, 0, 0.65, 0.764, 0.8, 0.128, 'Sequence lab')
  const points = Array.from({ length: 6 }, (_, j) => {
    const g = group(chamber)
    g.userData.dynamic = true
    cyl(g, 0, 0, 0, 0.116, 0.11, metal, 0.116, 16)
    const cap = cyl(
      g,
      0,
      0.061,
      0,
      0.101,
      0.024,
      new T.MeshStandardMaterial({ color: sea }),
      0.101,
      16,
    )
    label(g, 0, 0, 0.119, 0.139, 0.087, String(j + 1))
    const pin = cyl(g, 0, -0.26, 0, 0.016, 0.52, brass)
    return { g, cap, pin }
  })
  const wires = Array.from({ length: 6 }, () => {
    const w = cyl(chamber, 0, 0, 0, 0.014, 1, brass)
    w.userData.dynamic = true
    return w
  })
  const layouts = {
    flow: [
      [-0.51, 0],
      [-0.32, 0],
      [-0.11, 0],
      [0.11, 0],
      [0.32, 0],
      [0.51, 0],
    ],
    comparison: [
      [-0.39, -0.21],
      [0, -0.21],
      [0.39, -0.21],
      [-0.39, 0.21],
      [0, 0.21],
      [0.39, 0.21],
    ],
    classifier: [
      [-0.44, -0.16],
      [-0.44, 0.16],
      [0, 0],
      [0.41, -0.29],
      [0.41, 0],
      [0.41, 0.29],
    ],
    algorithm: [
      [-0.39, -0.21],
      [0, -0.21],
      [0.39, -0.21],
      [0.39, 0.21],
      [0, 0.21],
      [-0.39, 0.21],
    ],
    state: [
      [0, -0.44],
      [-0.39, -0.22],
      [0.39, -0.22],
      [-0.39, 0.22],
      [0.39, 0.22],
      [0, 0.44],
    ],
  }
  function mechanism(nodes, kind, positions) {
    points.forEach(({ g, cap, pin }, j) => {
      const a = (j * Math.PI) / 3,
        active = nodes.includes(j)
      const [x, z] =
        positions?.[j] ||
        layouts[kind]?.[j] ||
        (kind === 'network'
          ? [((j % 3) - 1) * 0.466, (j < 3 ? -1 : 1) * 0.265]
          : kind === 'agents'
            ? [Math.cos(a) * 0.48, Math.sin(a) * 0.47]
            : [(j % 2 ? 1 : -1) * 0.27, (Math.floor(j / 2) - 1) * 0.374])
      g.position.set(x, 1.28 + (active ? 0.31 : 0) - z * 0.39, z)
      pin.scale.y = (g.position.y - 0.85) / 0.52
      pin.position.y = -pin.scale.y * 0.26
      cap.material.emissive.setHex(active ? 0xffad38 : 0x0d4246)
    })
    wires.forEach((w, i) => {
      const a = nodes[i],
        b = nodes[i + 1]
      w.visible = b != null
      if (!w.visible) return
      const u = points[a].g.position,
        v = points[b].g.position
      w.position.copy(u).lerp(v, 0.5)
      w.scale.y = u.distanceTo(v)
      w.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        v.clone().sub(u).normalize(),
      )
    })
  }
  mechanism([0, 1, 2], 'memory')
  const tracer = ball(chamber, 0, 0, 0, 0.048, 0.048, 0.048, light)
  tracer.userData.dynamic = true
  K.animations.push((t, selected, reduce) => {
    const visible = wires.filter((w) => w.visible)
    tracer.visible = !!visible.length && !reduce
    if (!tracer.visible) return
    const f = t * 1.75,
      w = visible[Math.floor(f) % visible.length]
    tracer.position
      .set(0, ((f % 1) - 0.5) * w.scale.y, 0)
      .applyQuaternion(w.quaternion)
      .add(w.position)
  })
  const vault = pick(group(p, 2.27, 0, -1.54, -0.57), 2)
  box(vault, 0, 1.19, -0.14, 1.55, 2.37, 0.44, oak, 0.025)
  let drawer = 0
  drawers.forEach((name, j) => {
    const h = 1.89 / drawers.length,
      g = group(vault, 0, 2.118 - (j + 0.5) * h, 0.122)
    box(g, 0, 0, 0, 1.46, h - 0.038, 0.104, wood, 0.02)
    label(g, 0, 0.057, 0.058, 0.82, 0.129, name)
    box(g, 0, -0.105, 0.096, 0.348, 0.042, 0.085, brass, 0.017)
    for (let f = 0; f < 7; f++)
      box(
        g,
        0,
        0.021,
        -0.11 - f * 0.052,
        1.3,
        h - 0.04,
        0.041,
        [cream, sea, brass][f % 3],
      )
    pick(
      g,
      6 + studies.length + j,
      (f) =>
        (g.position.z =
          0.122 +
          Math.max(f, drawer === j ? vault.userData.open || 0 : 0) * 0.425),
      2.32,
    )
  })
  K.objects.find((o) => o.o === vault).move = (f) => (vault.userData.open = f)
  plant(vault, 0.12, 2.38, 0, 0.53)
  const shelf = group(p, -1.93, 0, 0.46, 0.42),
    top = desk(shelf, 0, 0, 1.74, 0.97)
  const journal = book(top, 0.04, 0, 0.032, 'Debug notes', red)
  journal.userData.open(2.81)
  pick(shelf, 3, (v) => journal.userData.open(2.77 - v * 0.41), 2)
  lamp(top, -0.62, 0, -0.22)
  for (let i = 0; i < 3; i++)
    book(
      top,
      0.55,
      0.074 * i,
      -0.07,
      'Field log',
      i % 2 ? sea : oak,
    ).scale.setScalar(0.84)
  label(shelf, 0, 0.737, 0.494, 0.77, 0.101, 'Engineering journal')
  const reader = pick(group(p, 3.22, 0, -0.05, -0.89), 4)
  const consoleDesk = desk(reader, 0, 0, 1.19, 0.85)
  K.computer(consoleDesk, 0, -0.17, 'Reading room', 'PUBLIC DOCUMENTS')
  const bench = pick(group(p, 1.64, 0, 0.58, -0.49), 5, null, 2.38),
    w = desk(bench, 0, 0, 1.62, 1.09)
  label(bench, 0, 0.735, 0.55, 0.69, 0.109, 'Path probe')
  const cells = Array.from({ length: 25 }, (_, i) => {
    const tile = box(
      w,
      0.133 * ((i % 5) - 2) - 0.18,
      0.052,
      0.133 * (Math.floor(i / 5) - 2),
      0.124,
      0.093,
      0.124,
      new T.MeshStandardMaterial({ color: sea }),
      0.013,
    )
    tile.userData.dynamic = true
    return tile
  })
  const arm = group(w, 0.5, 0, -0.203)
  arm.userData.dynamic = true
  cyl(arm, 0, 0.06, 0, 0.192, 0.12, metal)
  for (const [a, b] of [
    [
      [0, 0.14, 0],
      [0.11, 0.54, 0],
    ],
    [
      [0.11, 0.54, 0],
      [-0.34, 0.801, 0],
    ],
  ]) {
    rod(arm, a, b, 0.067, sea)
    ball(arm, ...b, 0.093, 0.094, 0.093, brass)
  }
  box(arm, -0.34, 0.77, 0, 0.22, 0.18, 0.17, metal, 0.022)
  cyl(arm, -0.34, 0.625, 0, 0.053, 0.14, brass)
  for (let i = 0; i < 4; i++)
    rod(
      w,
      [0.36, 0.035, 0.11 + i * 0.081],
      [0.713, 0.035, 0.11 + i * 0.081],
      0.025,
      i % 2 ? metal : oak,
    )
  K.animations.push(
    (t, s) =>
      (arm.rotation.y = -0.48 + (s === 5 ? 0.48 : 0.09) * Math.sin(t * 1.48)),
  )
  K.simulate = ({ path, blocked, nodes, kind, positions, drawer: d }) => {
    if (nodes) mechanism(nodes, kind, positions)
    if (d != null) drawer = d
    if (path)
      cells.forEach((m, j) => {
        m.material.color.setHex(
          path.includes(j) ? brass : blocked.has(j) ? red : sea,
        )
        m.scale.y = blocked.has(j) ? 2 : 1
      })
  }
}
