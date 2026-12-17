import { colony, partition } from './colony'
import { seeded } from './learning'
export function init(A) {
  const { T, box, cyl, metal, choice, button: b, range } = A
  let sim,
    s,
    mode = 0,
    tool = 0,
    overlay = 0,
    limit = A.low ? 56 : 156,
    last = 0
  const t = new T.Object3D()
  function pool(geo, color, n = limit) {
    const m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color }), n)
    m.frustumCulled = false
    A.dynamic.add(m)
    return m
  }
  const body = pool(new T.SphereGeometry(1, 10, 6), 0xffbf4e),
    wing = pool(new T.BoxGeometry(1, 1, 1), metal),
    heads = pool(new T.SphereGeometry(1, 8, 5), 0xb6ffff),
    vectors = pool(new T.BoxGeometry(1, 1, 1), 0xb7fdf4)
  const trails = pool(new T.BoxGeometry(1, 0.01, 1), 0x4bdec1, 1728)
  const rocks = pool(new T.CylinderGeometry(0.4, 0.47, 0.48, 8), 0x9b6960, 40),
    food = pool(new T.OctahedronGeometry(0.24), 0xff813f, 24)
  const beacon = cyl(A.floor, 0, 0.046, 0, 0.44, 0.094, 0x4cf2e1)
  for (let j = -11; j <= 11; j++)
    box(A.floor, j * 0.5, -0.005, 0, 0.012, 0.014, 8.96, 0x44656a)
  for (let j = -9; j <= 9; j++)
    box(A.floor, 0, -0.005, j * 0.5, 11.6, 0.014, 0.013, 0x44656a)
  for (let i = 0; i < 3; i++)
    cyl(
      A.floor,
      -4.3,
      0.03 + i * 0.05,
      0.25,
      0.79 - i * 0.18,
      0.056,
      [metal, 0xf7ac39, 0x275f66][i],
    )
  beacon.userData.dynamic = true
  A.bake(A.floor)
  A.view(0.96, 1.23)
  function set(m, i, p, y, a = 0, w = 1, h = 1, d = 1) {
    t.position.set(p.x, y, p.z)
    t.rotation.y = -a
    t.scale.set(w, h, d)
    t.updateMatrix()
    m.setMatrixAt(i, t.matrix)
  }
  function ui() {
    A.tools(
      choice('Simulation', ['Boids', 'Ant trails', 'Team transport'], mode) +
        choice(
          'Tool',
          ['Move target', 'Draw barriers', 'Add food', 'Erase'],
          tool,
        ) +
        b('minus', '− 8') +
        b('plus', '+ 8') +
        choice(
          'Overlay',
          [
            'Auto overlay',
            'Neighbors',
            'Direction',
            'Pheromones',
            'Best route',
            'Resources',
            'Off',
          ],
          overlay,
        ) +
        b('scatter', 'Disrupt') +
        b('tune', 'Tune'),
    )
  }
  function reset() {
    sim = colony(mode, seeded(), limit)
    s = sim.s
    last = 0
    tool = mode ? 2 : 0
    ui()
    A.note(
      [
        'Tap to guide the flock. Cyan noses indicate heading.',
        'Robots leave a trail as they return food to the striped nest.',
        'Two helpers must dock to carry a crystal to the nest.',
      ][mode],
      'curious',
      true,
    )
  }
  function point(v, phase) {
    if (
      A.paused ||
      Math.abs(v.x) > 5.48 ||
      Math.abs(v.z) > 3.95 ||
      phase === 'end' ||
      (phase === 'move' && tool === 2)
    )
      return
    const p = { x: v.x, z: v.z },
      far = (o) => Math.hypot(o.x - p.x, o.z - p.z) > 0.69
    if (tool === 0) {
      s.target = p
      if (mode) s.food[0] = p
    }
    if (
      tool === 1 &&
      s.rocks.length < 40 &&
      s.rocks.every(far) &&
      s.food.every(far) &&
      far(s.home)
    )
      s.rocks.push(p)
    if (tool === 2 && s.food.length < 24 && s.rocks.every(far)) {
      s.food.push(p)
      if (!mode) s.target = p
    }
    if (tool === 3) {
      s.rocks = s.rocks.filter(far)
      s.food = s.food.filter(far)
    }
  }
  function paint() {
    const near = overlay === 1 ? partition(s.agents)(s.agents[0], s.radius) : []
    beacon.visible = !mode
    beacon.position.set(s.target.x, 0.05, s.target.z)
    s.agents.forEach((p, i) => {
      set(body, i, p, 0.18, p.a, 0.15, 0.093, 0.095)
      body.setColorAt(
        i,
        new T.Color(
          p.bag || p.call
            ? 0xf88149
            : near.includes(p) || (overlay === 1 && !i)
              ? 0x42ff98
              : 0xffc547,
        ),
      )
      set(wing, i, p, 0.14, p.a, 0.101, 0.065, 0.28)
      set(
        heads,
        i,
        { x: p.x + 0.117 * Math.cos(p.a), z: p.z + 0.117 * Math.sin(p.a) },
        0.21,
        p.a,
        0.057,
        0.054,
        0.08,
      )
      set(
        vectors,
        i,
        { x: p.x + 0.33 * Math.cos(p.a), z: p.z + 0.33 * Math.sin(p.a) },
        0.14,
        p.a,
        0.38,
        0.015,
        0.02,
      )
    })
    for (const m of [body, heads, wing, vectors]) m.count = s.agents.length
    vectors.visible = overlay === 2
    body.instanceColor.needsUpdate = true
    rocks.count = s.rocks.length
    s.rocks.forEach((p, i) => set(rocks, i, p, 0.24))
    food.count = s.food.length
    food.visible = !!mode || overlay === 5
    s.food.forEach((p, i) =>
      set(food, i, p, 0.3, 0, ...(overlay === 5 ? [1.6, 1.6, 1.6] : [])),
    )
    let n = 0
    const trail = (k, w) =>
      set(
        trails,
        n++,
        { x: (k % 48) * 0.25 - 5.875, z: ((k / 48) | 0) * 0.25 - 4.375 },
        0.022,
        0,
        w,
        1,
        w,
      )
    if (overlay === 4) s.route.forEach((k) => trail(k, 0.21))
    if (overlay === 3 || (!overlay && mode === 1))
      s.map.forEach((v, k) => {
        if (v > 0.015) trail(k, Math.min(0.242, 0.04 + 0.42 * v))
      })
    trails.count = n
    for (const m of [body, heads, wing, vectors, trails, food, rocks])
      m.instanceMatrix.needsUpdate = true
    A.status(
      s.agents.length +
        ' units   /   ' +
        (mode ? 'Delivered ' + s.delivered : 'Flock flight') +
        '   /   ' +
        s.rocks.length +
        ' barriers',
    )
  }
  function action(k, v) {
    if (k === 'Simulation') {
      mode = v
      reset()
    }
    if (k === 'Tool') tool = v
    if (k === 'Overlay') overlay = v
    if (k === 'plus' || k === 'minus')
      sim.resize(s.agents.length + (k === 'plus' ? 8 : -8))
    if (k === 'scatter') {
      s.map.fill(0)
      for (const a of s.agents) {
        a.a += 2.4
        a.z *= 0.4
      }
      A.note('Signal lost. Watch how the group reorganizes.', 'curious', true)
    }
    if (k === 'tune')
      A.manual(
        'Colony controls',
        ['power', 'radius', 'evap', 'speed']
          .map(
            (k, i) =>
              '<p>' + range(k, s[k], 0.05, [4, 3, 1, 3][i], 0.05) + '</p>',
          )
          .join(''),
      )
    if (['power', 'radius', 'evap', 'speed'].includes(k)) s[k] = v
  }
  reset()
  return {
    reset,
    action,
    paint,
    point,
    key(k) {
      action(
        k === '+' ? 'plus' : k === '-' ? 'minus' : k === 'play' ? 'scatter' : k,
      )
    },
    step(dt) {
      sim.step(dt)
      if (s.delivered > last) {
        last = s.delivered
        if (last === 1) A.note('First delivery!', 'happy', true)
        if (mode === 1 && last >= 3 && s.route.length && s.route.length < 54)
          A.award(6)
      }
    },
    inspect: () => ({
      first: s.agents[0],
      agents: s.agents.length,
      evaporation: s.evap,
      deliveries: s.delivered,
      route: s.route,
      pheromone: Array.from(s.map, (v) => +v.toFixed(3)),
    }),
    help: [
      'Each robot follows a few local rules. Try changing the barriers.',
      'Boids combine separation, alignment and cohesion. Foragers sample five directions by trail strength. Porters signal neighbors and move in pairs.',
      'A spatial grid narrows neighbor queries. Each scent cell decays by the factor 1 − evaporation × dt. Instances share geometry.',
      partition,
    ],
  }
}
