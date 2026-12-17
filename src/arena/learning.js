export function seeded(seed = 17) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const actions = ['up', 'right', 'down', 'left']
export function adjacent(p, a, n) {
  const i = p + [-n, 1, n, -1][a]
  return i < 0 || i >= n * n || Math.abs((i % n) - (p % n)) > 1 ? p : i
}
export function transition(m, state, a) {
  const size = m.n * m.n,
    p = state % size,
    mask = Math.floor(state / size)
  let q = adjacent(p, a, m.n)
  if (m.cells[q] === 1) q = p
  const bit = m.cells[q] === 3 ? 1 : m.cells[q] === 4 ? 2 : 0
  const next = q + size * (mask | bit),
    collision = q === p
  const terminal = q === m.goal && (!m.cells.includes(3) || !!(mask & 1))
  return {
    next,
    terminal,
    collision,
    reward: terminal
      ? 100
      : collision
        ? -5
        : m.cells[q] === 2
          ? -10
          : bit && !(mask & bit)
            ? 6
            : -1,
  }
}
// Used for validation and benchmarking only. No policy code reads this route.
export function shortest(m, astar = false) {
  const todo = [m.start],
    prev = new Map([[m.start, null]]),
    cost = new Map([[m.start, 0]])
  const h = (s) =>
    Math.abs((s % m.n) - (m.goal % m.n)) +
    Math.abs((Math.floor(s / m.n) % m.n) - Math.floor(m.goal / m.n))
  while (todo.length) {
    if (astar) todo.sort((a, b) => cost.get(a) + h(a) - cost.get(b) - h(b))
    const s = todo.shift()
    for (let a = 0; a < 4; a++) {
      const { next, terminal } = transition(m, s, a)
      if (cost.has(next) && cost.get(next) <= cost.get(s) + 1) continue
      prev.set(next, s)
      cost.set(next, cost.get(s) + 1)
      if (terminal) {
        const route = []
        for (let u = next; u != null; u = prev.get(u))
          route.unshift(u % (m.n * m.n))
        return route
      }
      todo.push(next)
    }
  }
  return []
}
export function maze(n = 7, rng) {
  const cells = Array(n * n).fill(0),
    m = { n, cells, start: (n - 1) * n, goal: n - 1 }
  if (!rng) {
    for (let z = 1; z < n; z++) if (z !== n - 2) cells[z * n + 2] = 1
    if (n > 5)
      for (let z = 0; z < n - 2; z++) if (z !== 1) cells[z * n + n - 3] = 1
    cells[n + 1] = 2
    cells[n * (n - 2) + 1] = 4
  } else
    for (let i = 0; i < n * n; i++) {
      if (i === m.start || i === m.goal) continue
      const r = rng()
      cells[i] = r < 0.27 ? 1 : r < 0.36 ? 2 : 0
      if (cells[i] && !shortest(m).length) cells[i] = 0
    }
  return m
}
export function learn(q, s, a, t, alpha = 0.35, gamma = 0.96) {
  const i = s * 4 + a,
    j = t.next * 4
  const future = t.terminal ? 0 : Math.max(q[j], q[j + 1], q[j + 2], q[j + 3])
  q[i] += alpha * (t.reward + gamma * future - q[i])
}
export function decision(q, s, epsilon, rng) {
  if (epsilon > 0 && rng() < epsilon) return Math.floor(rng() * 4)
  let best = 0
  for (let a = 1; a < 4; a++) if (q[4 * s + a] > q[4 * s + best]) best = a
  return best
}
export class Learner {
  constructor(m, rng = Math.random, save) {
    this.m = m
    this.rng = rng
    this.q = new Float32Array(m.n * m.n * 16)
    this.visits = new Uint32Array(this.q.length / 4)
    this.episode = 0
    this.wins = 0
    this.best = 0
    this.epsilon = 1
    this.recent = []
    if (save) {
      for (const k of ['episode', 'wins', 'best', 'epsilon', 'recent'])
        this[k] = save[k]
      this.q.set(save.q)
      this.visits.set(save.visits)
    }
    this.begin()
  }
  begin() {
    this.s = this.m.start
    this.steps = 0
    this.collisions = 0
    this.reward = 0
    this.path = [this.s]
    this.done = false
    this.won = false
  }
  tick(training = true) {
    if (this.done) this.begin()
    const a = decision(this.q, this.s, training ? this.epsilon : 0, this.rng)
    const t = transition(this.m, this.s, a)
    this.steps++
    this.collisions += +t.collision
    this.reward += t.reward
    this.won = t.terminal
    this.done = t.terminal || this.steps >= this.m.n ** 2 * 4
    if (training) {
      learn(this.q, this.s, a, t)
      this.visits[this.s]++
    }
    this.s = t.next
    this.path.push(this.s)
    if (this.done && training) {
      this.episode++
      this.wins += +this.won
      if (this.won) this.best = Math.min(this.best || Infinity, this.steps)
      this.epsilon = Math.max(0.025, this.epsilon * 0.985)
      this.recent.push(+this.won)
      if (this.recent.length > 40) this.recent.shift()
      this.replay = this.path.slice()
    }
    return t
  }
  evaluate() {
    const copy = new Learner(this.m, this.rng)
    copy.q.set(this.q)
    while (!copy.done) copy.tick(false)
    return copy
  }
  snapshot() {
    const { episode, wins, best, epsilon, recent } = this
    return {
      episode,
      wins,
      best,
      epsilon,
      recent,
      q: Array.from(this.q),
      visits: Array.from(this.visits),
    }
  }
}
