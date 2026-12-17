import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { face } from './face'
// Rounded superellipsoids use the same meridians for the shell and screen bezel.
function shell(w, h, d, n, e = 0.82) {
  const g = new T.SphereGeometry(1, n, n / 2)
  const v = g.attributes.position
  const shape = (a) => Math.sign(a) * Math.abs(a) ** e
  for (let j = 0; j < v.count; j++)
    v.setXYZ(
      j,
      w * shape(v.getX(j)),
      h * shape(v.getY(j)),
      d * shape(v.getZ(j)),
    )
  g.computeVertexNormals()
  return g
}
function visor(w, h, z, n) {
  const points = [],
    uv = [],
    index = []
  for (let j = 0; j <= 10; j++) {
    const r = j / 10
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n,
        f = (x) => r * Math.sign(x) * Math.abs(x) ** 0.76,
        x = f(Math.cos(a)),
        y = f(Math.sin(a))
      points.push(x * w, y * h, z - 0.247 * r * r)
      uv.push(0.5 + x * 0.5, 0.5 + y * 0.5)
      if (j) {
        const b = (j - 1) * n + i,
          c = (j - 1) * n + ((i + 1) % n)
        index.push(b, b + n, c + n, b, c + n, c)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
export function rig(q) {
  const detailed = q >= 2,
    n = [20, 28, 40, 56][q],
    objects = new Set(),
    cache = new Map()
  function mat(c, r = 0.4, m = 0.08) {
    const k = [c, r, m].join()
    if (!cache.has(k))
      cache.set(
        k,
        new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }),
      )
    return cache.get(k)
  }
  const milk = mat(0xfff6dd, 0.24),
    silver = mat(0xb0c6c9, 0.29, 0.42),
    ink = mat(0x15303e, 0.27, 0.45),
    gold = mat(0xf39c43, 0.25, 0.48),
    sea = mat(0x128b94),
    light = new T.MeshBasicMaterial({ color: 0x76ffe7 })
  function add(p, o, x = 0, y = 0, z = 0) {
    p?.add(o)
    o.position.set(x, y, z)
    return o
  }
  function bone(parent, name, ...xyz) {
    const g = add(parent, new T.Group(), ...xyz)
    g.name = name
    return g
  }
  function mesh(p, g, m, ...xyz) {
    objects.add(g)
    objects.add(m)
    return add(p, new T.Mesh(g, m), ...xyz)
  }
  const ball = (p, m, x, y, z, w, h, d, e) =>
    mesh(p, shell(w, h, d, n, e), m, x, y, z)
  const round = (p, m, x, y, z, w, h, d, r = 0.04) =>
    mesh(p, new RoundedBoxGeometry(w, h, d, detailed ? 3 : 1, r), m, x, y, z)
  const hoop = (p, m, x, y, z, r, t) =>
    mesh(p, new T.TorusGeometry(r, t, 8, n), m, x, y, z)
  const disc = (p, m, y, r, h, b = r) =>
    mesh(p, new T.CylinderGeometry(r, b, h, n), m, 0, y, 0)
  const root = bone(null, 'Mochi'),
    body = bone(root, 'Torso', 0, -0.674, 0),
    head = bone(root, 'Head', 0, 0.368, 0)
  const ears = [],
    hands = []
  ball(head, milk, 0, 0, 0, 1.088, 0.814, 0.781, 0.79)
  const display = face(q)
  objects.add(display.texture)
  const glass = new T.MeshBasicMaterial({
    map: display.texture,
    toneMapped: false,
  })
  mesh(head, visor(1.041, 0.735, 0.895, n), ink)
  mesh(head, visor(1.015, 0.708, 0.91, n), gold)
  mesh(head, visor(1.0, 0.694, 0.926, n), glass).name = 'Curved display'
  // A separate rear service hatch, ceramic cheek shells and recessed acoustic vents.
  ball(head, silver, 0, 0, -0.542, 0.819, 0.595, 0.275)
  ball(head, milk, 0, 0, -0.584, 0.773, 0.551, 0.263)
  hoop(head, gold, 0, 0.012, -0.85, 0.173, 0.024)
  ball(head, sea, 0, 0.01, -0.846, 0.13, 0.13, 0.028)
  if (q)
    for (let i = -2; i <= 2; i++)
      round(head, ink, i * 0.082, -0.288, -0.795, 0.039, 0.113, 0.039)
  for (const s of [-1, 1]) {
    const ear = bone(head, 'Ear ' + s, s * 0.62, 0.619, -0.08)
    ears.push(ear)
    ball(ear, ink, 0, 0.061, 0, 0.122, 0.193, 0.117)
    ball(ear, gold, 0, 0.18, 0, 0.143, 0.102, 0.133)
    ball(ear, milk, 0, 0.354, 0, 0.18, 0.29, 0.159, 0.83)
    ball(ear, sea, 0, 0.371, 0.104, 0.107, 0.199, 0.065)
    if (q) ball(ear, light, 0, 0.443, 0.167, 0.035, 0.061, 0.011)
    const side = bone(head, 'Receiver ' + s, s * 1.028, 0, -0.038)
    side.rotation.z = (-s * Math.PI) / 2
    disc(side, ink, 0.012, 0.273, 0.135)
    disc(side, gold, 0.094, 0.234, 0.048)
    disc(side, milk, 0.155, 0.209, 0.107, 0.222)
    disc(side, sea, 0.216, 0.114, 0.023)
    disc(side, light, 0.234, 0.057, 0.023)
    const hand = bone(root, 'Mitten ' + s, s * 0.813, -0.611, 0.13)
    hands.push(hand)
    ball(hand, ink, 0, 0.158, 0, 0.119, 0.13, 0.11)
    hoop(hand, gold, 0, 0.106, 0, 0.134, 0.031).rotation.x = Math.PI / 2
    ball(hand, milk, 0, -0.03, 0, 0.183, 0.221, 0.173)
    ball(hand, milk, -s * 0.136, -0.044, 0.106, 0.076, 0.128, 0.087)
    ball(hand, sea, s * 0.078, -0.052, -0.128, 0.084, 0.111, 0.054)
  }
  disc(body, ink, 0.274, 0.32, 0.27)
  disc(body, gold, 0.25, 0.34, 0.068)
  ball(body, milk, 0, -0.05, 0, 0.572, 0.45, 0.477, 0.84)
  hoop(body, sea, 0, -0.225, 0, 0.546, 0.019).scale.y = 0.828
  body.children.at(-1).rotation.x = Math.PI / 2
  const badge = bone(body, 'Island indicator', 0, -0.045, 0.477)
  ball(badge, ink, 0, 0, 0, 0.208, 0.204, 0.042)
  hoop(badge, gold, 0, 0, 0.025, 0.201, 0.018)
  for (const [x, y, a, len] of [
    [-0.098, 0.01, -0.56, 0.144],
    [-0.036, 0.023, 0.63, 0.107],
    [0.017, 0.0, -0.61, 0.156],
    [0.085, 0.0, 0.49, 0.181],
    [0, -0.075, Math.PI / 2, 0.29],
  ]) {
    round(badge, light, x, y, 0.048, 0.024, len, 0.019, 0.008).rotation.z = a
  }
  if (q)
    for (let i = -1; i < 2; i++)
      round(body, ink, 0, -0.006 + i * 0.075, -0.467, 0.28, 0.034, 0.042)
  const jet = bone(body, 'Propulsion', 0, -0.44, 0)
  disc(jet, ink, 0, 0.38, 0.15, 0.306)
  disc(jet, gold, -0.087, 0.317, 0.06)
  disc(jet, light, -0.126, 0.297, 0.047)
  const exhaust = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    color: 0x5cecd9,
  })
  const plume = disc(jet, exhaust, -0.203, 0.24, 0.16, 0.135)
  const sparks = Array.from({ length: q * 2 }, () =>
    ball(jet, light, 0, 0, 0, 0.012, 0.036, 0.012),
  )
  const glasses = bone(head, 'Reading glasses', 0, 0, 0.99),
    safety = bone(head, 'Goggles', 0, 0, 0.982)
  const lens = new T.MeshBasicMaterial({
    color: 0xffb249,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
  })
  for (const s of [-1, 1]) {
    hoop(glasses, gold, 0.401 * s, -0.058, 0, 0.314, 0.031)
    const rim = hoop(safety, gold, 0.404 * s, 0, 0, 0.393, 0.057)
    rim.scale.y = 0.88
    ball(safety, lens, 0.404 * s, 0, 0, 0.369, 0.338, 0.055)
    round(safety, ink, 0.84 * s, 0, -0.238, 0.12, 0.16, 0.62).rotation.y =
      -0.38 * s
  }
  round(glasses, gold, 0, 0, 0, 0.22, 0.048, 0.044)
  round(safety, ink, 0, 0, 0.013, 0.17, 0.085, 0.095)
  const book = bone(root, 'Pocket book', 0, -0.69, 0.65)
  for (const s of [-1, 1]) {
    const page = bone(book, 'Leaf', s * 0.245, 0, 0)
    page.rotation.y = -s * 0.49
    round(page, cream(), 0, 0, 0, 0.53, 0.43, 0.09)
    round(page, sea, 0, -0.01, 0.063, 0.56, 0.445, 0.04)
    if (s === 1) round(page, gold, 0, 0.04, 0.09, 0.3, 0.04, 0.01)
  }
  function cream() {
    return mat(0xffe5aa)
  }
  const tool = bone(hands[0], 'Spanner', 0, 0, 0.19)
  round(tool, silver, 0, 0, 0, 0.078, 0.63, 0.05)
  mesh(
    tool,
    new T.TorusGeometry(0.116, 0.045, 8, 20, Math.PI * 1.51),
    silver,
    0,
    0.331,
    0,
  ).rotation.z = Math.PI * 0.75
  hoop(tool, gold, 0, -0.27, 0, 0.072, 0.017)
  const helmet = bone(head, 'Race helmet', 0, 0, 0)
  const racing = mat(0xe23d21)
  ball(helmet, racing, 0, 0.625, -0.04, 1.18, 0.55, 1.02)
  round(helmet, ink, 0, 0.462, 0.61, 2.11, 0.115, 1.02)
  round(helmet, gold, 0, 1.12, 0, 0.19, 0.09, 0.78)
  const flag = bone(hands[0], 'Starter flag', 0, 0, 0.23)
  round(flag, silver, 0, 0.28, 0, 0.047, 1.01, 0.05)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      round(
        flag,
        (i + j) % 2 ? ink : cream(),
        -0.071 - i * 0.14,
        0.71 - j * 0.14,
        0,
        0.142,
        0.142,
        0.032,
      )
  // Merge accessories and shell details per joint without flattening articulated parts.
  function batch(g) {
    const sets = new Map()
    for (const m of [...g.children]) {
      if (m.isGroup) {
        batch(m)
        continue
      }
      if (
        m === plume ||
        sparks.includes(m) ||
        m.material === glass ||
        m.material.transparent
      )
        continue
      if (!sets.has(m.material)) sets.set(m.material, [])
      sets.get(m.material).push(m)
    }
    for (const [material, ms] of sets)
      if (ms.length > 1) {
        const parts = ms.map((m) => {
          m.updateMatrix()
          m.removeFromParent()
          return (
            m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
          ).applyMatrix4(m.matrix)
        })
        mesh(g, mergeGeometries(parts), material)
        parts.forEach((o) => o.dispose())
      }
  }
  batch(root)
  function pose(emotion, t, gaze, bank, lift, location, intensity, dt) {
    const is = (...names) => +names.includes(emotion)
    const rest = is('sleepy', 'sleeping'),
      wave = is('wave', 'goodbye'),
      busy = is('excited'),
      curious = is('curious', 'confused'),
      think = is('thinking'),
      shy = is('shy'),
      shock = is('surprised'),
      point = is('focused', 'proud')
    const happy = is('happy', 'wave', 'goodbye', 'proud')
    glasses.visible = book.visible = location === 'book'
    helmet.visible = location === 'racing'
    flag.visible = helmet.visible && !!wave
    safety.visible = location === 'foundry'
    tool.visible = location === 'chip'
    const f = dt ? 1 - Math.exp(-dt * 11) : 1
    const lerp = (a, b) => a + (b - a) * f
    const wobble =
      intensity * (0.061 * Math.sin(t * 2.21) + 0.021 * Math.cos(t * 3.72))
    root.position.y = lerp(
      root.position.y,
      wobble * (rest ? 0.36 : 1) +
        0.09 * happy -
        0.142 * rest +
        0.15 * busy +
        0.14 * shock,
    )
    root.rotation.z = lerp(root.rotation.z, -bank * 0.16)
    body.rotation.x = lerp(body.rotation.x, bank * 0.12 - 0.16 * is('proud'))
    head.rotation.set(
      lerp(
        head.rotation.x,
        -0.127 * think + 0.11 * rest + 0.112 * book.visible - 0.085 * gaze[1],
      ),
      lerp(head.rotation.y, 0.19 * gaze[0] + 0.26 * shy + 0.12 * point),
      lerp(
        head.rotation.z,
        0.19 * curious - 0.11 * wave - 0.14 * think + wobble * 0.42,
      ),
    )
    display.update(emotion, t, gaze, f)
    for (let i = 0; i < 2; i++) {
      const s = i * 2 - 1,
        h = hands[i],
        ear = ears[i],
        raised = i * wave,
        clap = busy * (0.5 + 0.5 * Math.sin(t * 12))
      ear.rotation.z = lerp(
        ear.rotation.z,
        -s *
          (0.53 +
            0.87 * rest +
            0.3 * shy -
            0.28 * happy -
            0.4 * shock +
            curious * s * 0.365 +
            wobble * (1.4 + busy * 3)),
      )
      ear.scale.y = lerp(ear.scale.y, 1 - rest * 0.44)
      const up = (i ? 0 : think) + raised + shock * 0.61
      h.position.set(
        lerp(
          h.position.x,
          s *
            (0.814 +
              0.165 * happy +
              0.17 * up -
              0.62 * clap -
              0.53 * shy -
              0.29 * book.visible -
              0.34 * think * (1 - i) +
              0.14 * point * i),
        ),
        lerp(
          h.position.y,
          -0.688 +
            0.82 * up +
            0.18 * busy -
            0.092 * rest +
            0.12 * shy +
            0.39 * point * i +
            wobble * (i ? -1 : 1) +
            0.07 * raised * Math.sin(t * 10),
        ),
        lerp(h.position.z, 0.11 + 0.77 * Math.max(shy, busy, up, book.visible)),
      )
      h.rotation.z = lerp(
        h.rotation.z,
        s *
          (0.32 +
            1.98 * up +
            0.63 * point * i +
            raised * 0.61 * Math.sin(t * 9) +
            wobble),
      )
    }
    plume.scale.y = 1 + lift * 1.4 + wobble
    plume.position.y = -0.206 - 0.09 * lift
    sparks.forEach((o, i) => {
      o.visible = intensity > 0
      const a = 1 - ((t * 1.6 + i * 0.31) % 1)
      o.position.set(
        Math.sin(i * 5) * 0.13,
        -0.245 - (1 - a) * 0.29,
        Math.cos(i * 5) * 0.13,
      )
      o.scale.set(0.012 * a, 0.034 * a, 0.012 * a)
    })
  }
  return { root, pose, dispose: () => objects.forEach((r) => r.dispose()) }
}
