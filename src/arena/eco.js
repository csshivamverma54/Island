import { ecosystem, fitness, cost } from './genetics'
import { seeded } from './learning'
export function init(A) {
  const { T, group, box, metal, ball, cyl, mesh, button: b, choice, range } = A
  let env,
    tool = 0,
    speed = 1,
    follow = -1
  const critters = [],
    pellets = [],
    rocks = []
  const glass = new T.MeshPhongMaterial({
    color: 0x99eeef,
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
  })
  for (const s of [-1, 1]) {
    box(A.floor, 5.81 * s, 0.56, 0, 0.04, 1.12, 8.98, glass).castShadow = false
    box(A.floor, 0, 0.56, s * 4.49, 11.66, 1.12, 0.04, glass).castShadow = false
    for (let j = 0; j < 7; j++) {
      const g = group(A.floor, (j - 3) * 1.78, 0, s * 4.22)
      cyl(g, 0, 0.35, 0, 0.072, 0.72, 0x533f2a)
      for (let k = 0; k < 3; k++)
        cyl(
          g,
          0,
          0.66 + 0.22 * k,
          0,
          0.026,
          0.62,
          [0x285940, 0x368052, 0x689840][k],
          0.441 - k * 0.081,
          9,
        )
      g.scale.setScalar(0.55 + 0.45 * Math.abs(Math.cos(j)))
    }
  }
  const lake = cyl(A.floor, -2.1, 0, 0.83, 1.48, 0.077, 0x399da2, 1.48, 40)
  lake.scale.z = 0.57
  for (let i = 0; i < 128; i++) {
    const x = 5.57 * Math.sin(i * 27),
      z = 4.16 * Math.sin(i * 39)
    if (Math.hypot(x + 2.1, z - 0.83) > 1.42)
      for (let j = -1; j <= 1; j++)
        cyl(
          A.floor,
          x + j * 0.038,
          0.071,
          z,
          0.006,
          0.172 + j * 0.052,
          0x7fa24b,
          0.031,
          4,
        ).rotation.z = -j * 0.33
  }
  A.bake(A.floor)
  for (let i = 0; i < 48; i++) {
    const g = group(A.dynamic)
    const shell = ball(
      g,
      0,
      0.193,
      0,
      0.239,
      0.17,
      0.194,
      new T.MeshStandardMaterial(),
    )
    ball(g, 0.171, 0.222, 0, 0.122, 0.12, 0.169, metal)
    for (let s of [-1, 1]) {
      ball(g, 0.265, 0.239, s * 0.077, 0.035, 0.042, 0.041, 0x99ffee)
      for (let j of [-1, 1])
        ball(g, j * 0.115, 0.09, s * 0.161, 0.054, 0.08, 0.052, metal)
    }
    cyl(g, 0, 0.365, 0, 0.021, 0.094, A.brass)
    const antenna = ball(g, 0, 0.43, 0, 0.044, 0.044, 0.044, 0xffdc66)
    shell.userData.dynamic = antenna.userData.dynamic = true
    A.bake(g)
    critters.push({ g, shell, antenna })
    rocks.push(
      mesh(
        A.dynamic,
        new T.DodecahedronGeometry(0.46, 0),
        0x77716a,
        0,
        0.073,
        0,
      ),
    )
  }
  for (let j = 0; j < 100; j++)
    pellets.push(
      mesh(
        A.dynamic,
        new T.OctahedronGeometry(0.104),
        new T.MeshBasicMaterial({ color: 0xffe367 }),
        0,
        0,
        0,
      ),
    )
  function menu() {
    A.tools(
      choice('Tool', ['Add food', 'Remove', 'Rock', 'Follow'], tool) +
        choice('Habitat', ['Meadow', 'Heat wave', 'Rock field'], env.env) +
        choice('Speed', ['1×', '4×', '12×'], [1, 4, 12].indexOf(speed)) +
        b('options', 'Genetics') +
        b('inspect', 'Generations') +
        b('disrupt', 'Drought') +
        b('overview', 'Overview'),
    )
  }
  function reset() {
    env = ecosystem(seeded(72))
    tool = 0
    speed = 1
    follow = -1
    A.view(0.956, 1.01)
    menu()
    A.note(
      'Feed the colony or add rocks. Each generation lasts up to 17 simulated seconds.',
    )
  }
  reset()
  function inspect() {
    const best = env.agents.reduce((a, b) => (fitness(a) > fitness(b) ? a : b))
    return {
      model: 'Simplified computational evolution',
      traits: ['speed', 'sight', 'size', 'efficiency', 'turn', 'seek'],
      selected: env.agents[follow]?.g,
      leadingGenome: best.g,
      distribution: best.g.map((_, i) =>
        [0, 1, 2, 3].map(
          (b) =>
            env.agents.filter((a) => Math.min(3, Math.floor(a.g[i] * 4)) === b)
              .length,
        ),
      ),
      means: best.g.map(
        (_, i) => env.agents.reduce((s, c) => s + c.g[i], 0) / env.count,
      ),
      previous: env.history.slice(-3),
    }
  }
  return {
    reset,
    inspect,
    key(k) {
      if (k === 'play') {
        speed = speed === 1 ? 4 : speed === 4 ? 12 : 1
        menu()
      }
    },
    action(k, v) {
      if (k === 'Tool') tool = v
      if (k === 'Speed') speed = [1, 4, 12][v]
      if (k === 'Habitat') {
        env.env = v
        env.rocks = v === 2 ? Array.from({ length: 17 }, env.point) : []
      }
      if (k === 'disrupt') {
        env.food = []
        env.density = 5
        A.note('Drought · Food capacity is now five. Restore it in Genetics.')
      }
      if (k === 'overview') {
        follow = -1
        A.view(0.956, 1.01)
      }
      if (k === 'options')
        A.manual(
          'Habitat settings',
          range('Population', env.count, 4, 48) +
            range('Food', env.density, 2, 85) +
            range('Mutation', env.rate, 0, 1, 0.05),
        )
      if (k === 'Population') {
        env.resize(v)
        follow = -1
      }
      if (k === 'Food') {
        env.density = v
        env.food = env.food.slice(0, v)
      }
      if (k === 'Mutation') env.rate = v
      if (k === 'inspect')
        A.manual(
          'Generation comparison',
          '<pre>' +
            JSON.stringify(
              inspect(),
              (_, x) => (typeof x === 'number' ? +x.toFixed(3) : x),
              2,
            ) +
            '</pre>',
        )
    },
    point({ x, z }, phase) {
      if (
        phase !== 'start' ||
        Math.abs(x) > 5.55 ||
        Math.abs(z) > 4.14 ||
        A.paused
      )
        return
      const d = (o) => Math.hypot(x - o.x, z - o.z)
      if (tool === 0 && env.food.length < 100) env.food.push({ x, z })
      if (tool === 1)
        for (const key of ['rocks', 'food'])
          env[key] = env[key].filter((a) => d(a) > 0.68)
      if (tool === 2 && env.rocks.length < 48) env.rocks.push({ x, z })
      if (tool === 3)
        follow = env.agents.indexOf(
          env.agents.reduce((a, b) => (d(a) < d(b) ? a : b)),
        )
    },
    step(dt) {
      const gen = env.generation
      for (let j = 0; j < speed; j++) env.step(dt)
      if (gen !== env.generation) {
        follow = -1
        A.view(0.956, 1.01)
        A.note(
          'New generation · The top survivors passed on their traits.',
          'excited',
        )
        if (env.generation >= 4) A.award(3)
      }
    },
    paint() {
      let sum = 0,
        living = 0
      critters.forEach(({ g, shell, antenna }, i) => {
        const c = env.agents[i]
        g.visible = !!c && c.energy > 0
        if (!c) return
        sum += fitness(c)
        if (!g.visible) return
        living++
        g.position.set(c.x, 0.04, c.z)
        g.rotation.y = -c.a
        g.scale.setScalar(0.68 + c.g[2] * 0.74)
        shell.material.color.setHSL(0.04 + c.g[0] * 0.61, 0.75, 0.59)
        antenna.position.y = 0.37 + c.g[1] * 0.21
        if (i === follow) A.view(2.3, 0.94, 0, c.x, c.z)
      })
      for (const [list, objs] of [
        [env.rocks, rocks],
        [env.food, pellets],
      ])
        objs.forEach((o, i) => {
          o.visible = !!list[i]
          if (o.visible) o.position.set(list[i].x, 0.12, list[i].z)
        })
      A.status(
        'Gen ' +
          env.generation +
          ' · Alive ' +
          living +
          '/' +
          env.count +
          ' · Fitness ' +
          (sum / env.count).toFixed(1) +
          ' · Eaten ' +
          env.eaten +
          (follow >= 0 ? ' · Tracking #' + (follow + 1) : ''),
      )
    },
    help: [
      'Food fuels reproduction. Select Follow and tap a creature.',
      'Survival and intake determine parent selection. Color tracks speed, size tracks resource cost, antenna height tracks sight.',
      'Uniform crossover and per-gene mutation produce offspring. Heat increases the quadratic cost of speed.',
      cost,
    ],
  }
}
