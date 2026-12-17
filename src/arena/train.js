import { Learner, maze, actions, shortest, transition, learn } from './learning'
import { rig } from '../companion/rig'
export function init(A, searchMode = null) {
  const {
    T,
    group,
    box,
    cyl,
    mesh,
    metal,
    brass,
    cream,
    button: b,
    choice,
    tools,
    note,
    award,
  } = A
  let m,
    agent,
    n,
    cell,
    tiles = [],
    goal,
    playing = false,
    editor = false,
    tool = 0,
    heat = 0,
    optimal = [],
    showPath = false,
    replay = [],
    index = 0,
    speed = 1,
    mode = 'Ready',
    time = 0,
    clock = 0,
    worker,
    token = 0,
    challenge = false,
    level = 1,
    human,
    opponent,
    cursor = 0,
    lastMask = -1,
    fast = false
  const unit = rig(A.low ? 0 : 1),
    mini = unit.root
  const body = group(A.dynamic)
  body.add(mini)
  body.rotation.x = -0.67
  const band = cyl(body, 0, 1.33, 0, 0.42, 0.083, 0xff7c25)
  const pilot = group(A.dynamic)
  cyl(pilot, 0, 0.23, 0, 0.252, 0.46, 0x167cc4, 0.31)
  cyl(pilot, 0, 0.568, 0, 0.215, 0.221, cream)
  const beacon = group(A.dynamic)
  const ray = mesh(
    beacon,
    new T.TorusGeometry(0.31, 0.046, 9, 28),
    new T.MeshBasicMaterial({ color: 0x72ffbd }),
    0,
    0.36,
    0,
  )
  ray.rotation.x = 1.57
  const bright = new T.MeshBasicMaterial({ color: 0xffcd55 })
  const tile = new T.BoxGeometry(0.954, 0.143, 0.954),
    wall = new T.BoxGeometry(0.91, 0.47, 0.91)
  const px = (p) => ((p % n) - (n - 1) / 2) * cell,
    pz = (p) => ((Math.floor(p / n) % n) - (n - 1) / 2) * cell
  const markers = []
  for (let j = 0; j < 81; j++) {
    const g = group(A.floor)
    const base = mesh(
      g,
      tile,
      new T.MeshStandardMaterial({ color: cream }),
      0,
      0.053,
      0,
    )
    const barrier = mesh(g, wall, metal, 0, 0.374, 0)
    const bar = box(g, 0, 0.626, 0, 0.81, 0.036, 0.097, brass)
    const cross = group(g, 0, 0.15, 0)
    for (const a of [-0.78, 0.78])
      box(cross, 0, 0, 0, 0.09, 0.03, 0.7, 0xff9a68).rotation.y = a
    const item = mesh(g, new T.OctahedronGeometry(0.2), bright, 0, 0.39, 0)
    const flag = group(g)
    cyl(flag, -0.24, 0.47, 0, 0.024, 0.7, brass)
    box(flag, -0.065, 0.721, 0, 0.35, 0.19, 0.035, 0x76d2ff)
    const arrow = group(g, 0, 0.143, 0)
    for (let s of [-1, 1])
      box(arrow, s * 0.106, 0, 0, 0.063, 0.023, 0.335, metal).rotation.y =
        s * 0.78
    tiles.push({ g, base, barrier, bar, cross, item, flag, arrow })
  }
  const displayed = () =>
    human
      ? opponent.s
      : ['Replay', 'Evaluation'].includes(mode)
        ? replay[index]
        : agent.s
  function drawTiles() {
    const size = n * n,
      mask = Math.floor(displayed() / size)
    lastMask = mask
    tiles.forEach(({ g, base, barrier, bar, cross, item, flag, arrow }, j) => {
      g.visible = j < size
      if (!g.visible) return
      g.position.set(px(j), 0, pz(j))
      g.scale.setScalar(cell)
      const k = m.cells[j],
        s = j + mask * size
      barrier.visible = bar.visible = k === 1
      cross.visible = k === 2
      flag.visible = k === 3
      item.visible = k === 4 && !(mask & 2)
      arrow.visible = heat === 2 && !k && agent.visits[s] > 0 && j !== m.goal
      let best = 0
      for (let a = 1; a < 4; a++)
        if (agent.q[s * 4 + a] > agent.q[s * 4 + best]) best = a
      arrow.rotation.y = (-best * Math.PI) / 2
      const color = base.material.color
      color.setHex(
        j === m.goal
          ? 0x209e79
          : j === m.start
            ? 0x3e91b7
            : k === 2
              ? 0xaa392a
              : showPath && optimal.includes(j)
                ? 0xf9c051
                : ((j % n) + Math.floor(j / n)) % 2
                  ? 0xbdc5b7
                  : 0xd3d7c8,
      )
      if (heat === 1 && !k && j !== m.goal && j !== m.start)
        color.setHSL(
          0.53 - 0.5 * Math.min(1, Math.log1p(agent.visits[s]) / 5),
          0.68,
          0.55,
        )
      base.material.emissive.setHex(editor && j === cursor ? 0x8f6b12 : 0)
    })
    beacon.position.set(px(m.goal), 0.094, pz(m.goal))
    beacon.scale.setScalar(cell)
  }
  function stopWorker() {
    token++
    worker?.terminate()
    worker = null
    fast = false
  }
  function reset(board = m || maze()) {
    stopWorker()
    m = board
    n = m.n
    cell = 8.32 / n
    agent = new Learner(m)
    playing = editor = showPath = false
    human = opponent = null
    mode = 'Ready'
    challenge = false
    heat = 0
    cursor = m.start
    clock = time = index = 0
    replay = []
    body.scale.setScalar(0.257 * cell)
    pilot.scale.setScalar(cell)
    body.position.set(px(m.start), cell * 0.49, pz(m.start))
    optimal = shortest(m)
    A.view(innerWidth < 690 ? 1.03 : 0.94, 1.1, 0, 0, 0, 9.2)
    drawTiles()
    menu()
    note(
      'Reach the green beacon. Train learns by trial and error. Amber energy pays once.',
    )
  }
  function menu() {
    if (searchMode) return
    tools(
      editor
        ? choice(
            'Tool',
            [
              'Barrier',
              'Erase',
              'Start',
              'Goal',
              'Checkpoint',
              'Energy',
              'Hazard',
            ],
            tool,
          ) +
            choice('Size', ['5 × 5', '7 × 7', '9 × 9'], [5, 7, 9].indexOf(n)) +
            b('random', 'Random maze') +
            b('clear', 'Default maze') +
            b('done', 'Done')
        : b(
            'play',
            playing && mode === 'Training'
              ? 'Hold'
              : agent.episode
                ? 'Train more'
                : 'Train',
          ) +
            b('fast', fast ? 'Stop batch' : 'Train 300') +
            b('eval', 'Evaluate') +
            b('race', 'Race') +
            b('edit', 'Build maze') +
            b('challenge', 'Challenge') +
            b('more', 'Tools') +
            (human ? A.pad() : ''),
    )
  }
  function more() {
    A.manual(
      'Training tools',
      choice('Speed', ['Slow', 'Normal', 'Fast'], speed) +
        choice('Floor', ['Normal', 'Visit heat', 'Policy arrows'], heat) +
        b('optimal', 'Compare shortest path') +
        b('replay', 'Replay last episode') +
        b('reset', 'Reset training') +
        b('save', 'Save') +
        b('load', 'Load maze & policy') +
        b('curve', 'Learning curve') +
        '<p>Load restores the saved maze along with its trained policy. Gold shows the shortest legal route. Red floor tiles cost energy. A blue flag must be visited before the goal. Select a tile to inspect learned actions.</p>',
    )
  }
  function testWin() {
    if (agent.wins) {
      award(0)
      if (agent.best === optimal.length - 1) award(1)
    }
    if (
      challenge &&
      agent.evaluate().won &&
      agent.evaluate().steps <= optimal.length
    ) {
      challenge = false
      level = Math.min(3, level + 1)
      note(
        'Challenge complete! Choose Challenge again for the next course.',
        'excited',
        true,
      )
    }
  }
  function batch() {
    stopWorker()
    playing = false
    fast = true
    mode = 'Training'
    human = null
    menu()
    const t = token
    worker = new Worker(new URL('./trainer.worker.js', import.meta.url), {
      type: 'module',
    })
    worker.onmessage = ({ data }) => {
      if (t !== token) return
      if (A.paused) {
        worker.deferred = data
        return
      }
      finishBatch(data)
    }
    worker.onerror = () => {
      stopWorker()
      note('Batch unavailable. Use Train for live learning.')
      menu()
    }
    worker.postMessage({ m, token, save: agent.snapshot(), count: 300 })
  }
  function finishBatch(data) {
    stopWorker()
    agent = new Learner(m, Math.random, data.state)
    agent.replay = data.path
    drawTiles()
    evaluate()
    testWin()
  }
  function evaluate() {
    const ev = agent.evaluate()
    replay = ev.path
    mode = 'Evaluation'
    index = clock = 0
    human = null
    playing = true
    menu()
    note(
      ev.won
        ? 'Greedy policy reached the beacon in ' +
            ev.steps +
            ' moves. Watch the replay.'
        : 'The greedy policy still loops. Try more training.',
      ev.won ? 'excited' : 'thinking',
    )
  }
  function race(algorithm = searchMode) {
    stopWorker()
    const ev = algorithm ? null : agent.evaluate()
    if (ev && (!ev.won || !agent.episode)) {
      note('Train a successful policy before racing. Try Train 300.')
      return
    }
    replay = algorithm ? shortest(m, algorithm === 'A*') : ev.path
    human = { s: m.start, steps: 0, collisions: 0, finish: 0 }
    opponent = { s: m.start, steps: 0, collisions: 0, finish: 0 }
    index = clock = 0
    time = -3
    mode = 'Race'
    playing = true
    editor = false
    menu()
    note('Blue runner vs Mochi. Use arrows or WASD. Ready…', 'wave', true)
  }
  function checkRace() {
    if ((human.finish && opponent.finish) || time > 60) {
      playing = false
      const win = human.finish && human.finish < opponent.finish
      if (win) award(2)
      const line = (p) =>
        (p.finish ? p.finish.toFixed(1) + 's' : 'DNF') +
        ' · ' +
        p.steps +
        ' moves · ' +
        p.collisions +
        ' hits · ' +
        (p.finish ? Math.round(((optimal.length - 1) / p.steps) * 100) : 0) +
        '%'
      note(
        (win ? 'You won! ' : '') +
          'You ' +
          line(human) +
          ' / AI ' +
          line(opponent),
        win ? 'excited' : 'happy',
        true,
      )
      if (searchMode)
        A.save(
          'matches',
          [
            'Maze race · ' +
              (win ? 'You won' : opponent.finish ? 'AI won' : 'Time up'),
            ...A.read('matches', []),
          ].slice(0, 20),
        )
      menu()
    }
  }
  function key(k) {
    const a = actions.indexOf(k)
    if (k === 'play' && !searchMode) {
      action('play')
      return
    }
    if (editor) {
      if (a >= 0) {
        cursor = Math.min(n * n - 1, Math.max(0, cursor + [-n, 1, n, -1][a]))
        drawTiles()
      }
      if (k === 'choose') edit(cursor)
      return
    }
    if (!human || A.paused || !playing || time < 0 || a < 0 || human.finish)
      return
    const result = transition(m, human.s, a)
    human.s = result.next
    human.steps++
    human.collisions += +result.collision
    if (result.terminal) human.finish = Math.max(0.01, time)
    checkRace()
  }
  function edit(j) {
    const board = { ...m, cells: [...m.cells] },
      k = [1, 0, 0, 0, 3, 4, 2][tool]
    if (tool === 2) board.start = j
    else if (tool === 3) board.goal = j
    else if (j === m.start || j === m.goal) {
      note('Move the start or goal before placing an obstacle.')
      return
    }
    if (k === 3 || k === 4)
      board.cells = board.cells.map((v) => (v === k ? 0 : v))
    board.cells[j] = k
    if (board.start === board.goal || !shortest(board).length) {
      note('That edit blocks the route. Try another tile.')
      return
    }
    reset(board)
    editor = true
    cursor = j
    menu()
    drawTiles()
    note('Maze changed. Learning starts fresh. Blue flags are required.')
  }
  function action(k, v) {
    if (actions.includes(k)) {
      key(k)
      return
    }
    if (k === 'more') {
      more()
      return
    }
    if (k === 'curve') {
      const samples = agent.recent
      A.manual(
        'Last ' + samples.length + ' episodes',
        '<p>Green marks a goal. Rust marks a time limit.</p><div style="display:flex;gap:3px;align-items:end;height:80px">' +
          samples
            .map(
              (w) =>
                '<i style="background:' +
                (w ? '#73eed4' : '#da805f') +
                ';height:' +
                (w ? 72 : 29) +
                'px;flex:1"></i>',
            )
            .join('') +
          '</div><p>' +
          samples.reduce((a, b) => a + b, 0) +
          ' successful runs</p>' +
          b('more', 'Back to tools'),
      )
      return
    }
    if (k === 'Speed') {
      speed = v
      return
    }
    if (k === 'Floor') {
      heat = v
      drawTiles()
      return
    }
    if (k === 'Tool') {
      tool = v
      return
    }
    if (A.$('dialog').open) A.$('dialog').close()
    if (k === 'optimal') {
      showPath = !showPath
      drawTiles()
      note(
        'Shortest legal path · ' +
          (optimal.length - 1) +
          ' steps. Costs are ignored.',
      )
      return
    }
    if (k === 'save') {
      note(
        A.save('agent', { m, agent: agent.snapshot() })
          ? 'Training saved on this device.'
          : 'Storage unavailable.',
      )
      return
    }
    if (k === 'load') {
      const record = A.read('agent')
      if (
        !record?.m ||
        record.agent?.q?.length !== record.m.n ** 2 * 16 ||
        ![5, 7, 9].includes(record.m.n) ||
        !shortest(record.m).length
      ) {
        note('No valid saved maze and policy.')
        return
      }
      reset(record.m)
      agent = new Learner(m, Math.random, record.agent)
      evaluate()
      return
    }
    if (k === 'reset') {
      reset()
      return
    }
    if (k === 'challenge') {
      reset(maze([5, 7, 9][level - 1], Math.random))
      challenge = true
      note(
        'Level ' +
          level +
          ' · Train a policy to finish within ' +
          optimal.length +
          ' moves.',
      )
      return
    }
    if (
      k === 'edit' ||
      k === 'done' ||
      k === 'Size' ||
      k === 'random' ||
      k === 'clear'
    ) {
      stopWorker()
      if (k === 'Size') reset(maze([5, 7, 9][v]))
      if (k === 'random') reset(maze(n, Math.random))
      if (k === 'clear') reset(maze(n))
      editor = k !== 'done'
      playing = false
      human = null
      mode = 'Ready'
      drawTiles()
      menu()
      note(
        editor
          ? 'Choose a tool, then tap tiles. Arrows and Enter also work.'
          : 'Ready to train.',
      )
      return
    }
    if (k === 'race') {
      race()
      return
    }
    if (k === 'fast') {
      if (fast) {
        stopWorker()
        mode = 'Ready'
        menu()
      } else batch()
      return
    }
    stopWorker()
    if (k === 'eval') {
      evaluate()
      return
    }
    if (k === 'replay') {
      if (!agent.replay) {
        note('Finish an episode first.')
        return
      }
      human = null
      replay = agent.replay
      index = clock = 0
      mode = 'Replay'
      playing = true
    }
    if (k === 'play') {
      playing = mode === 'Training' ? !playing : true
      mode = 'Training'
      human = null
      note(
        playing
          ? 'Mochi learns which actions lead to better rewards by trying different paths.'
          : 'Training held.',
      )
    }
    menu()
  }
  function step(dt) {
    if (!playing) return
    if (mode === 'Race') {
      time += dt
      if (time < 0) return
      if (
        !opponent.finish &&
        time >= (index + 1) * (searchMode ? 0.33 : 0.37)
      ) {
        const next = replay[++index]
        opponent.collisions += +(next === opponent.s)
        opponent.s = next
        opponent.steps++
        if (index === replay.length - 1) opponent.finish = time
      }
      checkRace()
      return
    }
    clock += dt * [0.4, 1, 4][speed]
    if (clock < (mode === 'Training' ? 0.077 : 0.182)) return
    clock = 0
    if (mode === 'Training') {
      const t = agent.tick()
      if (t.terminal) {
        A.beep(626)
        note('Beacon reached in ' + agent.steps + ' steps.', 'excited')
        testWin()
      }
      if (agent.done && !agent.wins && agent.episode % 3 === 0)
        note('Still exploring. Try a batch of 300 episodes.', 'thinking')
      if (agent.done || heat || lastMask !== Math.floor(agent.s / (n * n)))
        drawTiles()
    } else if (index < replay.length - 1) index++
    else {
      playing = false
      menu()
    }
  }
  function paint(dt) {
    const pos = displayed()
    if (lastMask !== Math.floor(pos / (n * n))) drawTiles()
    const f = A.S.reduce ? 1 : 1 - Math.exp(-dt * 21)
    body.position.lerp(
      new T.Vector3(px(pos) + (human ? 0.128 : 0), cell * 0.585, pz(pos)),
      f,
    )
    unit.pose(
      agent.won ? 'happy' : 'normal',
      A.S.reduce ? 0 : performance.now() / 1000,
      [0, 0],
      0,
      playing ? 0.6 : 0,
      'train',
      A.S.reduce ? 0 : 0.6,
      dt,
    )
    pilot.visible = !!human
    if (human) pilot.position.set(px(human.s) - 0.19, 0.12, pz(human.s))
    if (!A.S.reduce && !A.paused)
      ray.position.y = 0.4 + 0.091 * Math.sin(performance.now() * 0.004)
    if (A.paused) return
    A.status(
      human
        ? (time < 0
            ? 'Start in ' + Math.ceil(-time)
            : 'Race · ' + time.toFixed(1) + ' s') +
            '   You ' +
            human.steps +
            ' / AI ' +
            opponent.steps
        : (editor ? 'Editor' : mode) +
            '   ·   Ep ' +
            agent.episode +
            '   ·   Best ' +
            (agent.best || '–') +
            ' / ' +
            (optimal.length - 1) +
            '   ·   Wins ' +
            Math.round((agent.wins * 100) / (agent.episode || 1)) +
            '%   ·   Reward ' +
            agent.reward +
            '   ·   ε ' +
            agent.epsilon.toFixed(2),
    )
  }
  reset()
  return {
    step,
    paint,
    reset,
    action,
    key,
    race,
    point(v, phase) {
      if (phase !== 'start' || A.paused) return
      const x = Math.floor(v.x / cell + n / 2),
        z = Math.floor(v.z / cell + n / 2)
      if (x < 0 || z < 0 || x >= n || z >= n) return
      const j = x + z * n
      if (editor) edit(j)
      else if (!human) {
        const start = 4 * (j + Math.floor(displayed() / (n * n)) * n * n)
        note(
          'Up / right / down / left · ' +
            [...agent.q.slice(start, start + 4)]
              .map((v) => v.toFixed(2))
              .join(' / '),
        )
      }
    },
    pause(v) {
      if (!v && worker?.deferred) finishBatch(worker.deferred)
    },
    dispose() {
      stopWorker()
      unit.dispose()
    },
    inspect: () => ({
      episode: agent.episode,
      state: agent.s,
      steps: agent.steps,
      epsilon: agent.epsilon,
      Q: Array.from(agent.q.slice(agent.s * 4, agent.s * 4 + 4)),
      optimal: optimal.length - 1,
      recent: agent.recent,
      opponent,
      human,
    }),
    help: [
      'Mochi learns which actions lead to better rewards by trying different paths.',
      'Four actions per tile. A checkpoint and energy pickup add two memory bits. The beacon pays 100, ordinary steps cost 1, barriers cost 5 and hazards cost 10. A first pickup earns 6.',
      'Q ← Q + α(r + γ max Q′ − Q). Terminal goals have no bootstrap. Episode time limits truncate training. The shortest route is measured independently.',
      learn,
    ],
  }
}
