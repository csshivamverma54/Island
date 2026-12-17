import {
  tracks,
  circuit,
  spawn,
  sensors,
  drive,
  merit,
  control,
  heat,
  evolve,
  beams,
} from './motors'
export function init(A) {
  const { T, box, cyl, group, metal, cream, choice, button: b, range } = A
  const names = ['Breakwater', 'Switchback', 'Rift', 'Build a track'],
    cameras = ['Overhead', 'Follow', 'Cinematic', 'Spectator']
  const red = 0xe34a36,
    blue = 0x1397bd
  let pendingMode = 0,
    index = 0,
    mode = 0,
    camera = 0,
    cfg,
    track,
    cars,
    best,
    generation,
    worker,
    time,
    over,
    user,
    record,
    leader,
    glide = 0,
    custom = A.read('circuit', [4, 3, 0.22, 0.25]),
    saved,
    held = new Set()
  const count = A.low ? 14 : 24
  const stripes = [],
    parts = [],
    wheels = [],
    lamps = [],
    rays = []
  function ribbon(w1, w2, y, color) {
    const g = new T.BufferGeometry(),
      points = new T.BufferAttribute(new Float32Array(192 * 6 * 3), 3),
      colors = []
    g.setAttribute('position', points)
    for (let j = 0; j < 192; j++)
      for (let n = 0; n < 6; n++)
        colors.push(...new T.Color(color(j)).toArray())
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    const obj = new T.Mesh(
      g,
      new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
    )
    obj.receiveShadow = true
    obj.frustumCulled = false
    A.floor.add(obj)
    stripes.push(() => {
      let i = 0
      for (let j = 0; j < 192; j++)
        for (let k of [0, 1, 2, 2, 1, 3]) {
          const p = track.sample(
            ((j + (k >> 1)) * Math.PI) / 96,
            1 + (k % 2 ? w1 : w2) * track.width,
          )
          points.setXYZ(i++, p.x, Array.isArray(y) ? y[k % 2] : y, p.z)
        }
      points.needsUpdate = true
      g.computeVertexNormals()
    })
  }
  ribbon(-1, 1, 0, () => 0x303842)
  ribbon(-0.012, 0.012, 0.006, (j) => (j % 4 ? 0x303842 : 0xe7cf95))
  for (let s of [-1, 1]) {
    ribbon(s * 0.93, s, 0.01, (j) => ((j >> 1) % 2 ? red : cream))
    ribbon(s, s, [0.009, 0.142], (j) => ((j >> 2) % 2 ? metal : cream))
    ribbon(s, s * 1.07, 0.143, () => 0x839695)
  }
  const line = group(A.floor)
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 2; j++)
      box(
        line,
        (i - 5.5) / 6,
        0.016,
        j * 0.132,
        1 / 6,
        0.022,
        0.132,
        (i + j) % 2 ? metal : cream,
      )
  for (let i = 0; i < 3; i++) {
    lamps.push(
      cyl(
        A.floor,
        1.71,
        0.16,
        -0.34 + i * 0.34,
        0.134,
        0.24,
        new T.MeshBasicMaterial({ color: red }),
      ),
    )
  }
  box(A.floor, 0, 0.1, 0, 2.91, 0.16, 1.36, metal, 0.04)
  const pit = A.label(
    A.floor,
    0,
    0.198,
    0.04,
    2.61,
    0.81,
    'ISLAND  /  GP',
    '',
    '#13242b',
    '#ffa480',
  )
  pit.rotation.x = -Math.PI / 2
  for (let j = 0; j < 5; j++) {
    const r = group(A.floor, -1 + j * 0.48, 0, -0.94)
    box(r, 0, 0.14, 0, 0.42, 0.28, 0.39, j % 2 ? cream : red, 0.04)
    box(r, 0, 0.32, 0, 0.36, 0.17, 0.3, metal)
  }
  for (let j = 0; j < count; j++) {
    const m = group(A.dynamic),
      body =
        j === 0
          ? 0xffae16
          : j === 1
            ? blue
            : [red, 0x31c8ad, 0x8675dc, cream][j % 4]
    box(m, 0, 0.095, 0, 0.46, 0.118, 0.21, body, 0.033)
    box(m, -0.034, 0.169, 0, 0.193, 0.09, 0.173, metal, 0.029)
    box(m, -0.21, 0.181, 0, 0.068, 0.046, 0.34, body, 0.01)
    box(m, 0.211, 0.112, 0, 0.062, 0.04, 0.15, cream)
    A.bake(m)
    const tires = []
    for (let x of [-0.145, 0.14])
      for (let s of [-1, 1]) {
        let w = cyl(m, x, 0.076, s * 0.132, 0.078, 0.078, 0x171a1f, 0.078, 10)
        w.rotation.x = 1.57
        tires.push(w)
      }
    parts.push(m)
    wheels.push(tires)
  }
  for (let i = 0; i < 5; i++)
    rays.push(box(A.dynamic, 0, 0.18, 0, 1, 0.015, 0.011, 0x74ecdf))
  const smoke = Array.from({ length: 12 }, () =>
    A.ball(A.dynamic, 0, 0, 0, 0.05, 0.05, 0.05, 0xa7aaa0),
  )
  function ui() {
    A.tools(
      choice('Mode', ['Watch AI train', 'Human vs AI', 'Championship'], mode) +
        choice('Circuit', names, index) +
        choice('Camera', cameras, camera) +
        (!mode
          ? b('evolve', worker ? 'Stop batch' : 'Train 15 generations')
          : A.pad()) +
        (index === 3 ? b('edit', 'Edit track') : '') +
        (over && mode === 2 && user.lap && index < 2
          ? b('next', 'Next circuit')
          : ''),
    )
    const pad = A.$('.pad')
    if (pad)
      for (let el of pad.children) {
        el.style.touchAction = 'none'
        el.onpointerdown = (e) => {
          el.setPointerCapture(e.pointerId)
          held.add(el.dataset.do)
        }
        el.onlostpointercapture =
          el.onpointercancel =
          el.onpointerup =
            () => held.delete(el.dataset.do)
      }
  }
  function stop() {
    worker?.terminate()
    worker = null
  }
  function start() {
    stop()
    time = mode ? -3 : 0
    over = false
    held.clear()
    user = mode ? spawn(track, null, 0.079) : null
    cars = mode ? [user, spawn(track, best.g)] : heat(track, count, 77)
    if (!mode && best) cars[0] = spawn(track, best.g)
    leader = cars[0]
    ui()
    A.note(
      mode
        ? 'Steer with ← → and accelerate with ↑. Brake with ↓. Gold is yours.'
        : 'Watch the sensors. Drivers that miss a bend leave the heat.',
      'curious',
      true,
    )
  }
  function reset() {
    stop()
    if (mode === 2 && index === 3) index = 0
    cfg = tracks[index] || custom
    track = circuit(cfg)
    stripes.forEach((f) => f())
    line.position.x = cfg[0]
    line.position.z = track.sample(0).z
    line.scale.x = track.width * cfg[0]
    saved = 'lap:' + cfg.join(',')
    best = A.read('driver:' + saved)
    generation = best?.gen || 0
    record = A.read(saved)
    pendingMode = 0
    if (mode && !best?.lap) {
      pendingMode = mode
      mode = 0
      start()
      batch()
      A.note(
        'Qualifying the opponent. Your race starts after a successful lap.',
      )
      return
    }
    start()
  }
  function accept(data) {
    stop()
    cars = data.cars
    generation = data.generation
    leader = cars[0]
    if (!best || merit(data.best) > merit(best)) {
      best = { ...data.best, gen: generation }
      A.save('driver:' + saved, best)
      if (best.lap) {
        A.note(
          'Lap complete in ' +
            best.elapsed.toFixed(2) +
            ' s. Ready for a race.',
          'happy',
          true,
        )
        A.award(5)
      }
    }
    if (best?.lap && pendingMode) {
      mode = pendingMode
      pendingMode = 0
      start()
      return
    }
    ui()
  }
  function batch() {
    worker = new Worker(new URL('./motors.worker.js', import.meta.url), {
      type: 'module',
    })
    worker.onmessage = (e) => {
      if (A.paused) worker.pending = e.data
      else accept(e.data)
    }
    worker.onerror = () => {
      stop()
      ui()
      A.note('Batch failed. Live heats continue.')
    }
    worker.postMessage({ cfg, cars, generation, n: 15 })
    ui()
  }
  function step(dt) {
    if (over || worker) return
    time += dt
    glide += dt
    if (time < 0) return
    if (mode && time < dt) {
      A.beep(830)
      A.note('Go! Pass all 16 checkpoints in order.', 'happy', true)
    }
    const key = (k) => +(held.has(k) || A.keys.has(k))
    for (const c of cars)
      drive(
        track,
        c,
        dt,
        c === user
          ? [key('right') - key('left'), key('up'), key('down')]
          : null,
      )
    const active = cars
      .filter((c) => !c.dead)
      .sort((a, b) => merit(b) - merit(a))
    leader = user || active[0] || cars[0]
    if (mode && (user.lap || user.dead || cars[1].lap)) {
      over = true
      if (user.lap) {
        record = Math.min(user.elapsed, record || Infinity)
        A.save(saved, record)
      }
      A.note(
        user.lap
          ? mode === 2 && index === 2
            ? 'Final won!'
            : 'You won this heat!'
          : user.dead
            ? 'Off course or stalled. Restart to retry.'
            : 'AI wins this heat.',
        'proud',
        true,
      )
      ui()
    } else if (!mode && !active.some((c) => !c.lap))
      accept(evolve(track, cars, generation, 1))
  }
  function paint(dt) {
    parts.forEach((m, i) => {
      const c = cars[i]
      m.visible = !!c && (!c.dead || c === user)
      if (!m.visible) return
      m.position.set(c.x, 0, c.z)
      m.rotation.y = -c.a
      wheels[i].forEach((w) => (w.rotation.y += (dt * c.v) / 0.078))
    })
    const l = leader,
      d = sensors(track, l)
    smoke.forEach((m, i) => {
      const a = (time * 2 + i / 12) % 1
      m.visible =
        !A.S.reduce &&
        l.v > 2 &&
        Math.abs(control(l.g || best.g, d)[0]) > 0.39 &&
        time > 0
      m.position.set(
        l.x - (0.26 + 0.51 * a) * Math.cos(l.a),
        0.09 + a * 0.12,
        l.z - (0.26 + 0.51 * a) * Math.sin(l.a),
      )
      m.scale.setScalar(0.054 * (1 - a))
    })
    rays.forEach((m, i) => {
      m.visible = !mode
      const r = beams[i] + l.a,
        len = d[i] * 2.79
      m.position.set(
        l.x + Math.cos(r) * len * 0.5,
        0.17,
        l.z + Math.sin(r) * len * 0.5,
      )
      m.scale.x = len
      m.rotation.y = -r
    })
    lamps.forEach((m, i) =>
      m.material.color.set(
        time >= 0 ? 0x49f489 : time >= -3 + i ? red : 0x551a12,
      ),
    )
    if (camera === 1) {
      A.customView()
      A.camera.position.set(
        l.x - 2.43 * Math.cos(l.a),
        2.13,
        l.z - 2.43 * Math.sin(l.a),
      )
      A.camera.lookAt(l.x + 0.54 * Math.cos(l.a), 0, l.z + 0.54 * Math.sin(l.a))
    } else if (camera === 2)
      A.view(0.84, 0.83, A.S.reduce ? 0.37 : glide * 0.19)
    else if (camera === 3) A.view(1.49, 0.79, -0.2, l.x * 0.69, l.z * 0.69)
    else A.view(0.94, 1.34)
    A.status(
      mode
        ? time < 0
          ? 'Start in ' + Math.ceil(-time)
          : time.toFixed(2) +
            ' s   /   P' +
            (l.progress >= cars[1].progress ? 1 : 2) +
            '   /   Gate ' +
            l.gate +
            '/16   /   Best ' +
            (record?.toFixed(2) || '—')
        : (worker
            ? 'Training…'
            : 'Gen ' +
              generation +
              '   /   ' +
              cars.filter((c) => !c.dead).length +
              ' drivers   /   Gate ' +
              l.gate +
              '/16') +
            '   /   Fitness ' +
            (best ? merit(best).toFixed(1) : '—'),
    )
  }
  function action(k, v) {
    if (k === 'Mode') {
      mode = v
      if (v === 2) index = 0
      reset()
    }
    if (k === 'Circuit') {
      index = v
      if (index === 3 || mode === 2) mode = 0
      reset()
      if (index === 3) action('edit')
    }
    if (k === 'Camera') camera = v
    if (k === 'evolve') {
      if (worker) {
        pendingMode = 0
        stop()
        ui()
      } else batch()
    }
    if (k === 'next') {
      index++
      reset()
    }
    if (k === 'edit')
      A.manual(
        'Shape your circuit',
        '<p>Adjust the closed loop. All sixteen gates move with the road.</p>' +
          range('Length', custom[0], 3, 4.6, 0.1) +
          range('Depth', custom[1], 2.4, 3.3, 0.1) +
          range('Width', custom[2], 0.18, 0.26, 0.01) +
          range('Bend', custom[3], -0.6, 0.6, 0.05) +
          b('build', 'Build and save'),
      )
    if (k === 'build') {
      custom = [...A.root.querySelectorAll('dialog input')].map(
        (el) => +el.value,
      )
      circuit(custom)
      A.save('circuit', custom)
      A.$('dialog').close()
      reset()
    }
  }
  reset()
  return {
    reset,
    paint,
    step,
    action,
    dispose: stop,
    pause(v) {
      held.clear()
      if (!v && worker?.pending) accept(worker.pending)
    },
    inspect: () => ({
      generation,
      leader,
      sensors: sensors(track, leader),
      best,
    }),
    help: [
      'Drivers sense barriers. The most successful pass their steering habits to the next generation.',
      'Nine inputs feed three tanh outputs for steering, throttle and braking. The top two survive. Other genomes mix parental weights and mutation.',
      'Signed angular displacement prevents repeated gate rewards. A completed lap earns a time bonus. Fifteen-generation batches run in a worker.',
      control,
    ],
  }
}
