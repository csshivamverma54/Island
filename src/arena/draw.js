import { preprocess, infer, adapt } from './digits'
export async function init(A) {
  const { button: b, choice, range, box, cyl, metal, cream } = A
  // Two banks of 24 lights show the live ReLU response.
  const lights = []
  for (let s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      box(A.floor, 4.7 * s, 0.16, j * 1.3 - 2.6, 1.7, 0.3, 1.1, metal, 0.08)
      for (let k = 0; k < 5; k++) {
        const bulb = cyl(
          A.floor,
          (4.1 + k * 0.29) * s,
          0.39,
          j * 1.3 - 2.6,
          0.111,
          0.27,
          new A.T.MeshStandardMaterial({ color: 0x276765 }),
        )
        bulb.userData.dynamic = true
        if (j === 4 && k === 4) bulb.material.color.set(cream)
        else lights.push(bulb)
      }
    }
    box(A.floor, 3.54 * s, 0.18, 0, 0.2, 0.34, 7.8, metal, 0.08)
  }
  A.bake(A.floor)
  A.view(1, 1.25)
  const surface = document.createElement('section')
  surface.className = 'scanner'
  surface.innerHTML =
    '<canvas aria-label="Digit ink" width="256" height="256"></canvas><div><canvas width="8" height="8" aria-label="Network input"></canvas><output>Draw 0–9</output></div>'
  A.board.append(surface)
  const [paper, preview] = surface.querySelectorAll('canvas'),
    out = surface.querySelector('output'),
    ctx = paper.getContext('2d', { willReadFrequently: true }),
    tiny = preview.getContext('2d')
  let model,
    mode = 0,
    target = 2,
    strokes = [],
    size = 26,
    x,
    result,
    score,
    time,
    drawing = false,
    label = 0,
    steps = 0
  try {
    model = await (await fetch('/arena/digits.json')).json()
    infer(model, Array(64).fill(0))
  } catch {
    model = null
    A.note('Digit model unavailable. Reload after reconnecting.')
  }
  function tools() {
    A.tools(
      choice(
        'Mode',
        ['Free draw', 'Beat the AI', 'Speed challenge', 'Teach the AI'],
        mode,
      ) +
        b('undo', 'Undo') +
        b('clear', 'Clear') +
        range('Brush', size, 12, 50, 2) +
        b('predict', 'Predict') +
        (mode === 3
          ? choice(
              'Label',
              Array.from({ length: 10 }, (_, j) => 'Label ' + j),
              label,
            ) + b('teach', 'Train one step')
          : '') +
        (mode === 1 ? b('claim', 'Looks right to me') : ''),
    )
  }
  function classify(speak = true) {
    const ink = ctx.getImageData(0, 0, 256, 256).data
    // Average into four-pixel cells before bilinear sampling to suppress jagged edges.
    const p = new Float32Array(64 * 64)
    for (let i = 0; i < 65536; i++)
      p[(i >> 10) * 64 + ((i % 256) >> 2)] += ink[4 * i + 3] / 4080
    x = preprocess(p, 64)
    tiny.clearRect(0, 0, 8, 8)
    x?.forEach((v, i) => {
      tiny.fillStyle = 'rgba(255,255,255,' + v + ')'
      tiny.fillRect(i % 8, i >> 3, 1, 1)
    })
    result = x && model ? infer(model, x) : null
    const max = result ? Math.max(0.01, ...result.h) : 1
    lights.forEach((light, i) => {
      const f = result ? result.h[i] / max : 0
      light.scale.y = 0.59 + f * 2.15
      light.material.emissive.setHex(0xff6c23).multiplyScalar(f)
    })
    const top = result?.p
      .map((v, i) => [i, v])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
    out.textContent = top
      ? top.map(([i, v]) => i + '   ' + (100 * v).toFixed(1) + '%').join('\n')
      : model
        ? 'Draw 0–9'
        : 'Offline error'
    if (!top || !speak) return
    let winner = top[0][0]
    A.note('My prediction is ' + winner + '.', 'curious', true)
    if (mode === 2 && time > 0 && winner === target) {
      score++
      A.beep(720)
      A.award(4)
      target = (target + 3) % 10
      clear()
    }
    return winner
  }
  function line(stroke, i) {
    const u = stroke.points[i],
      v = stroke.points[i - 1] || u
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'white'
    ctx.lineWidth = stroke.size
    ctx.beginPath()
    ctx.moveTo(...v)
    ctx.lineTo(u[0] + 0.01, u[1])
    ctx.stroke()
  }
  function redraw() {
    ctx.clearRect(0, 0, 256, 256)
    strokes.forEach((s) => s.points.forEach((_, i) => line(s, i)))
    classify(false)
  }
  function clear() {
    drawing = false
    strokes = []
    redraw()
  }
  function reset() {
    score = 0
    target = 2
    time = 45
    clear()
    tools()
    if (model)
      A.note(
        [
          'Draw a single digit from 0 to 9.',
          'Fool the network with a legible digit. You judge legibility.',
          'Sketch each request before time runs out.',
          'Choose the correct label. Each step changes the output weights for this visit.',
        ][mode],
      )
  }
  function point(e) {
    if (!drawing || A.paused) return
    const r = paper.getBoundingClientRect(),
      s = strokes.at(-1)
    s.points.push([
      ((e.clientX - r.left) * 256) / r.width,
      ((e.clientY - r.top) * 256) / r.height,
    ])
    line(s, s.points.length - 1)
  }
  paper.onpointerdown = (e) => {
    if (A.paused || drawing) return
    paper.setPointerCapture(e.pointerId)
    strokes.push({ size, points: [] })
    drawing = true
    A.note('Looking at your strokes…', 'thinking', true)
    point(e)
  }
  paper.onpointermove = point
  paper.onpointercancel = () => (drawing = false)
  paper.onpointerup = () => {
    if (drawing) {
      drawing = false
      classify()
    }
  }
  function action(k, v) {
    if (k === 'Mode') {
      mode = v
      reset()
    }
    if (k === 'Brush') size = v
    if (k === 'Label') label = v
    if (k === 'undo') {
      strokes.pop()
      redraw()
    }
    if (k === 'clear') clear()
    if (k === 'predict') classify()
    if (k === 'teach' && result) {
      adapt(model, x, label)
      steps++
      classify(false)
      A.note(
        'Output layer updated locally. Leaving this game resets these weights.',
        'proud',
        true,
      )
    }
    if (k === 'claim' && result && classify() !== target) {
      score++
      target = (target + 7) % 10
      clear()
      A.note('Self-judged trick recorded.', 'happy', true)
    }
  }
  reset()
  return {
    reset,
    action,
    key(k) {
      action(
        {
          Backspace: 'undo',
          Delete: 'clear',
          choose: 'predict',
          play: 'predict',
        }[k],
      )
    },
    step(dt) {
      if (mode === 2 && time > 0) {
        time = Math.max(0, time - dt)
        if (!time) {
          A.note('Time up! Restart to play again.')
          A.save('digitBest', Math.max(score, A.read('digitBest', 0)))
        }
      }
    },
    paint() {
      A.status(
        mode === 1 || mode === 2
          ? (time ? 'Draw ' + target : 'Finished') +
              '   /   ' +
              score +
              ' points' +
              (mode === 2
                ? '   /   ' +
                  Math.ceil(time) +
                  's   /   Best ' +
                  A.read('digitBest', 0)
                : '')
          : mode === 3
            ? 'Local updates   /   ' + steps
            : 'Digit reader   /   8 × 8 input',
      )
    },
    inspect: () => ({
      input: x,
      hidden: result?.h,
      probabilities: result?.p,
      steps,
    }),
    help: [
      'Draw in white. The little square shows what the reader sees. The 48 amber lights show which hidden units respond.',
      'A 64 → 48 ReLU → 10 softmax network estimates scores for digits. Confidence can be misleading on unfamiliar handwriting.',
      'Ink is cropped and sampled at a fixed aspect ratio. Teach applies one output gradient step per press. Nothing leaves this browser.',
      infer,
    ],
  }
}
