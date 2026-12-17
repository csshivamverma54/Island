import { project, score } from './portfolio'
const sigmoid = (x) => 1 / (1 + Math.exp(-x)),
  relu = (x) => Math.max(x, 0),
  { sin, cos, hypot } = Math
const demos = [
  [
    'Forward propagation',
    'Input x',
    -3,
    3,
    0.1,
    1,
    'Three hidden units turn negative inputs into zero. A sigmoid squashes the combined signal into a number between zero and one.',
    'h = ReLU([x, −x, 1−x]) · y = σ(h₁ − h₂ + ½h₃)',
  ],
  [
    'Linear regression',
    'Points per hour',
    0,
    8,
    0.25,
    2,
    'Adjust the reward for one more study hour. Shorter residual lines indicate smaller errors.',
    'ŷ = 15 + 0.6 × previous marks + slope × hours',
  ],
  [
    'K-means clustering',
    'Update steps',
    0,
    10,
    1,
    2,
    'Each dot joins its closest center. Each center moves to the mean of its assigned dots.',
    'μₖ = Σ xᵢ / nₖ for the points assigned to k',
  ],
  [
    'Decision boundary',
    'Threshold',
    -1,
    1,
    0.05,
    0,
    'The line separates two predicted classes. A higher threshold makes the orange class harder to enter.',
    'Orange if σ(x + y − threshold) ≥ 0.5',
  ],
  [
    'Gradient descent',
    'Learning rate',
    0,
    1,
    0.02,
    0.16,
    'Follow eight updates from the right. Too large a step can bounce between opposite sides of the bowl.',
    'L(w) = w² · w ← w − 2ηw',
  ],
  [
    'Activation functions',
    'Input x',
    -4,
    4,
    0.1,
    1,
    'Compare a ReLU that clips negative values, a sigmoid between zero and one and tanh between −1 and one.',
    'ReLU = max(0,x) · σ = 1/(1+exp(−x)) · tanh = 2σ(2x)−1',
  ],
  [
    '3D scatter plot',
    'Rotation',
    -180,
    180,
    1,
    28,
    'Drag to rotate study hours, prior marks and resulting scores. The surface shows a prediction with four points per hour.',
    'score = 15 + 0.6 × marks + 4 × hours + noise',
  ],
  [
    'Hand landmarks',
    'Finger curl',
    0,
    1,
    0.01,
    0.23,
    'These 21 sample points show how a pose can be described by coordinates. No webcam or trained classifier is used.',
    'Five chains of four joints share one wrist.',
  ],
  [
    'Netflix EDA example',
    'Minimum year',
    2016,
    2024,
    1,
    2019,
    'Compare film and series counts in an invented streaming catalog. These are synthetic examples, independent of Netflix records.',
    'Count titles by type where release year ≥ minimum year.',
  ],
  [
    'Sales analytics',
    'Unit price',
    1,
    30,
    1,
    12,
    'Explore six months of synthetic unit sales. Adjust price to compare monthly revenue.',
    'Revenue = units sold × unit price',
  ],
]
export function lab(el, path, initial) {
  if (!el) return
  let options =
    path === project
      ? [7]
      : path === score
        ? [1, 6]
        : [0, 1, 2, 3, 4, 5, 6, 8, 9]
  el.innerHTML =
    '<label>Experiment<select>' +
    options
      .map((i) => '<option value="' + i + '">' + demos[i][0] + '</option>')
      .join('') +
    '</select></label><div></div>'
  let select = el.querySelector('select'),
    panel = el.lastChild
  function setup() {
    let id = +select.value,
      [name, label, min, max, step, start, explain, math] = demos[id]
    panel.innerHTML =
      '<small>SIMULATION · SYNTHETIC EXAMPLE</small><canvas width="660" height="336" aria-label="' +
      name +
      ' visualization"></canvas><label>' +
      label +
      ' <output></output><input type="range" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" value="' +
      start +
      '"></label><strong aria-live="polite"></strong><p>' +
      explain +
      '</p><code>' +
      math +
      '</code><button>Reset</button>'
    const additional = {
      0: '<label>Output weight<input name="weight" type="range" min="-2" max="2" step=".1" value="1"></label><label>Bias<input name="bias" type="range" min="-2" max="2" step=".1" value="0"></label><label>Hidden activation<select name="activation"><option>ReLU</option><option>Tanh</option><option>Sigmoid</option><option>Leaky ReLU</option></select></label>',
      1:
        path === score
          ? '<label>Study hours<input name="hours" type="range" min="0" max="8" value="3"></label><label>Previous marks<input name="marks" type="range" min="0" max="100" value="65"></label><label>Practice papers<input name="papers" type="range" min="0" max="10" value="2"></label><p id="prediction" aria-live="polite"></p>'
          : '',
      7: '<label>Rotate hand<input name="rotation" type="range" min="-180" max="180" value="0"></label><button type="button" id="play">Play gesture</button>',
    }
    if (additional[id]) panel.insertAdjacentHTML('beforeend', additional[id])
    const get = (name) => panel.querySelector('[name=' + name + ']')
    let timer
    let canvas = panel.querySelector('canvas'),
      c = canvas.getContext('2d'),
      input = panel.querySelector('input'),
      mint = '#73eacf',
      gold = '#ffaf61',
      blue = '#87baff',
      colors = [mint, gold, blue, '#e898cb']
    function pathLine(pts, col = '#648589', w = 2) {
      c.strokeStyle = col
      c.lineWidth = w
      c.beginPath()
      for (let p of pts) c.lineTo(...p)
      c.stroke()
    }
    function dot(p, color, r = 5) {
      c.fillStyle = color
      c.beginPath()
      c.arc(...p, r, 0, 7)
      c.fill()
    }
    function text(s, x, y, col = 'white') {
      c.fillStyle = col
      c.font = '18px Arial'
      c.fillText(s, x, y)
    }
    let arr = (n, f) => Array.from({ length: n }, (_, i) => f(i))
    function draw() {
      let data = {
        id,
        value: +input.value,
        ratio: (+input.value - min) / (max - min),
        rotation:
          id === 7 ? (Number(get('rotation').value) * Math.PI) / 180 : 0,
      }
      let v = +input.value,
        msg = ''
      panel.querySelector('output').value = v
      c.clearRect(0, 0, 660, 336)
      for (let i = 30; i < 660; i += 40)
        pathLine(
          [
            [i, 0],
            [i, 336],
          ],
          '#16363d',
          1,
        )
      for (let i = 8; i < 336; i += 40)
        pathLine(
          [
            [0, i],
            [660, i],
          ],
          '#16363d',
          1,
        )
      if (id === 0) {
        const activation = get('activation').value,
          weight = +get('weight').value,
          bias = +get('bias').value
        const h = [v, -v, 1 - v].map(
          [relu, Math.tanh, sigmoid, (x) => Math.max(x, x * 0.01)][
            get('activation').selectedIndex
          ],
        )
        const out = sigmoid(weight * h[0] - h[1] + 0.5 * h[2] + bias)
        data.network = [h, out]
        panel.querySelector('code').textContent =
          'h = ' +
          activation +
          '([x, −x, 1−x]) · y = σ(' +
          weight +
          'h₁ − h₂ + ½h₃ + ' +
          bias +
          ')'
        panel.querySelector('p').textContent =
          'The three hidden units use ' +
          activation +
          '. The sigmoid converts their weighted sum into a value between zero and one.'
        h.forEach((n, i) => {
          let p = [320, 64 + i * 104]
          pathLine([[80, 168], p, [570, 168]], colors[i], 2 + n * 2)
          dot(p, colors[i], 27)
          text(n.toFixed(1), 307, p[1] + 6, '#09232b')
        })
        dot([80, 168], mint, 28)
        dot([570, 168], gold, 32)
        text(v.toFixed(1), 60, 175, '#09232b')
        text(out.toFixed(2), 551, 174, '#09232b')
        msg = 'Sigmoid output ' + out.toFixed(4)
      } else if (id === 1 || id === 6) {
        if (get('hours')) {
          const [hours, marks, papers] = ['hours', 'marks', 'papers'].map(
            (n) => +get(n).value,
          )
          data.sample = [hours, marks, papers]
          panel.querySelector('#prediction').textContent =
            'Illustrative prediction · 15 + 0.6 × ' +
            marks +
            ' + ' +
            v +
            ' × ' +
            hours +
            ' + 0.8 × ' +
            papers +
            ' = ' +
            (15 + 0.6 * marks + v * hours + 0.8 * papers).toFixed(2) +
            ' points. The residual plot below uses zero practice papers.'
        }
        let err = 0,
          a = id === 1 ? 0 : (v * Math.PI) / 180
        function p(i, j, s) {
          let x = (i - 2.5) * 76,
            z = (j - 2.5) * 61
          return [
            330 + x * cos(a) - z * sin(a),
            168 + (x * sin(a) + z * cos(a)) * 0.29 - (s - 65) * 2.65,
          ]
        }
        let pred = (i, j) => 15 + 0.6 * (40 + j * 10) + i * (id === 1 ? v : 4)
        let grid = (i, j) => p(i, j, pred(i, j))
        for (let i = 0; i < 6; i++) {
          pathLine([grid(i, 0), grid(i, 5)], mint)
          pathLine([grid(0, i), grid(5, i)], mint)
          for (let j = 0; j < 6; j++) {
            let real = 39 + 6 * j + i * 4 + 3 * sin((i + 6 * j) * 21),
              q = p(i, j, real)
            err += Math.abs(real - pred(i, j))
            pathLine([q, grid(i, j)], gold)
            dot(q, gold)
          }
        }
        text('Hours × prior marks → score', 20, 30)
        msg =
          'Mean absolute error ' +
          (err / 36).toFixed(2) +
          ' points · 36 students'
      } else if (id === 2) {
        let pts = arr(90, (i) => [
            164 + 165 * (i % 3) + 84 * sin(i * 35),
            100 + (i % 3 === 1 ? 128 : 0) + 60 * cos(i * 13),
          ]),
          centers = [
            [98, 210],
            [240, 155],
            [380, 260],
          ]
        const group = (p) =>
          centers
            .map(([x, y]) => hypot(x - p[0], y - p[1]))
            .reduce((a, d, i) => (d < a.d ? { d, i } : a), { d: Infinity }).i
        for (let k = 0; k < v; k++)
          centers = centers.map((p, j) => {
            let set = pts.filter((q) => group(q) === j)
            return set.length
              ? p.map((_, d) => set.reduce((s, q) => s + q[d], 0) / set.length)
              : p
          })
        data.clusters = pts.map((p) => [...p, group(p)])
        data.centers = centers
        pts.forEach((p) => dot(p, colors[group(p)]))
        centers.forEach((p, i) => {
          dot(p, 'white', 13)
          dot(p, colors[i], 9)
        })
        msg =
          'Cluster sizes ' +
          centers
            .map((_, j) => pts.filter((q) => group(q) === j).length)
            .join(' / ')
      } else if (id === 3) {
        data.classes = []
        let count = 0
        for (let i = 0; i < 96; i++) {
          let x = sin(i * 71),
            y = cos(i * 13),
            pred = sigmoid(x + y - v) >= 0.5
          data.classes.push([x, y, pred])
          count += +pred
          dot([330 + x * 260, 168 - y * 130], pred ? gold : mint)
        }
        pathLine(
          [
            [70, 168 - (v + 1) * 130],
            [590, 168 - (v - 1) * 130],
          ],
          'white',
        )
        msg = count + ' of 96 classified orange'
      } else if (id === 4) {
        let p = (x) => [330 + x * 132, 300 - x * x * 62],
          x = 2
        pathLine(
          arr(101, (i) => p(i * 0.044 - 2.2)),
          mint,
          3,
        )
        let pts = [p(x)]
        for (let i = 0; i < 8; i++) {
          x -= v * 2 * x
          pts.push(p(x))
        }
        pathLine(pts, gold)
        pts.forEach((q) => dot(q, gold, 7))
        data.path = pts.map((p) => (p[0] - 330) / 132)
        msg = 'Final loss ' + (x * x).toFixed(5)
      } else if (id === 5) {
        data.curves = []
        let values = [
          relu,
          sigmoid,
          Math.tanh,
          (x) => Math.max(x, x * 0.01),
        ].map((f, i) => {
          data.curves.push(arr(41, (j) => f(j / 5 - 4)))
          let p = (x) => [330 + x * 72, 242 - f(x) * 49]
          pathLine(
            arr(121, (j) => p(j / 15 - 4)),
            colors[i],
            3,
          )
          dot(p(v), colors[i], 7)
          text(
            ['ReLU', 'Sigmoid', 'Tanh', 'Leaky ReLU'][i],
            30 + i * 117,
            32,
            colors[i],
          )
          return f(v).toFixed(2)
        })
        msg = values.join(' / ')
      } else if (id === 7) {
        let wrist = [319, 305]
        for (let i = 0; i < 5; i++) {
          let a = (i - 2) * 0.34,
            p = [wrist, [320 + 45 * (i - 2), i ? 195 : 237]]
          for (let j = 1; j < 4; j++) {
            let [x, y] = p.at(-1)
            p.push([
              x + sin(a + j * v * 0.86) * 39,
              y - cos(a + j * v * 0.86) * (i === 2 ? 53 : 43),
            ])
          }
          pathLine(p, mint, 4)
          p.forEach((q) => dot(q, gold, 7))
        }
        msg = '21 landmarks · simulated pose'
      } else {
        let bars =
          id === 8
            ? [
                ['Film', 0],
                ['Series', 0],
              ]
            : [28, 41, 37, 60, 48, 65].map((n, i) => ['M' + (i + 1), n * v])
        if (id === 8)
          for (let i = 0; i < 120; i++)
            if (2016 + (i % 9) >= v) bars[+(i % 5 < 2)][1]++
        data.bars = bars
        bars.forEach(([label, n], i) => {
          let h = (n / (id === 8 ? 80 : 2100)) * 245,
            x = 69 + (i * 545) / bars.length
          c.fillStyle = colors[i % 3]
          c.fillRect(x, 282 - h, 58, h)
          text(label, x, 313)
          text(n, x, 270 - h)
        })
        msg =
          'Total ' +
          bars.reduce((sum, b) => sum + b[1], 0) +
          (id === 8 ? ' titles' : ' revenue units')
      }
      el.dispatchEvent(
        new CustomEvent('simulation', { bubbles: true, detail: data }),
      )
      panel.querySelector('strong').textContent = msg
    }
    panel.oninput = draw
    const play = panel.querySelector('#play')
    function stop() {
      cancelAnimationFrame(timer)
      timer = 0
      if (play) play.textContent = 'Play gesture'
    }
    if (play)
      play.onclick = () => {
        if (timer) {
          stop()
          return
        }
        play.textContent = 'Pause gesture'
        const step = (t) => {
          if (!play.isConnected) return
          input.value = 0.42 + 0.4 * Math.sin(t * 0.002)
          draw()
          timer = requestAnimationFrame(step)
        }
        timer = requestAnimationFrame(step)
      }
    panel.querySelector('button').onclick = () => {
      stop()
      panel
        .querySelectorAll('input')
        .forEach((field) => (field.value = field.defaultValue))
      if (get('activation')) get('activation').selectedIndex = 0
      input.value = start
      draw()
    }
    if (id === 6) {
      canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId)
      canvas.onpointermove = (e) => {
        if (canvas.hasPointerCapture(e.pointerId)) {
          input.value = +input.value + e.movementX
          draw()
        }
      }
    }
    draw()
  }
  select.onchange = setup
  const choice = new URLSearchParams(location.search).get('demo')
  if (initial != null) select.value = String(initial)
  else if (choice && options.includes(+choice)) select.value = String(+choice)
  setup()
}
