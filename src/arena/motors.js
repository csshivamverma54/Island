import { seeded } from './learning.js'
import { cross, clamp } from './genetics.js'
const tau = Math.PI * 2
export const tracks = [
  [4.42, 3.27, 0.245, 0],
  [4.31, 3.16, 0.225, 0.36],
  [4.32, 3.15, 0.204, -0.55],
]
export function circuit([rx, rz, width, bend]) {
  if (!(
    rx >= 3 &&
    rx <= 4.6 &&
    rz >= 2.4 &&
    rz <= 3.3 &&
    width >= 0.18 &&
    width <= 0.265 &&
    Math.abs(bend) <= 0.6
  ))
    throw Error('Invalid circuit')
  const wave = (x) => bend * Math.sin(1.25 * x)
  const sample = (a, r = 1) => {
    let x = rx * Math.cos(a) * r
    return { x, z: rz * Math.sin(a) * r + wave(x) }
  }
  const radius = (x, z) => Math.hypot(x / rx, (z - wave(x)) / rz)
  const angle = (x, z) => Math.atan2((z - wave(x)) / rz, x / rx)
  const valid = (x, z) => Math.abs(radius(x, z) - 1) <= width - 0.041
  const gates = Array.from({ length: 16 }, (_, i) =>
    sample(((i + 1) * tau) / 16),
  )
  return { sample, radius, angle, valid, gates, width }
}
export function car(g, offset = 0) {
  return {
    g,
    x: 0,
    z: 0,
    a: Math.PI / 2,
    v: 0,
    elapsed: 0,
    progress: 0,
    best: 0,
    gate: 0,
    idle: 0,
    offset,
    dead: false,
    lap: false,
  }
}
export function spawn(track, g, offset = 0) {
  return { ...car(g, offset), ...track.sample(0, 1 + offset) }
}
export const beams = [-1.21, -0.51, 0, 0.51, 1.21]
export function sensors(track, c) {
  const a = track.angle(c.x, c.z),
    t = track.sample(a + 0.025),
    q = track.sample(a),
    p = track.gates[c.gate % 16]
  const rel = (p) => Math.sin(Math.atan2(p.z - c.z, p.x - c.x) - c.a)
  return [
    ...beams.map((r) => {
      let x = c.x,
        z = c.z,
        u = Math.cos(c.a + r) * 0.155,
        v = Math.sin(c.a + r) * 0.155
      for (let j = 1; j <= 18; j++) {
        x += u
        z += v
        if (!track.valid(x, z)) return j / 18
      }
      return 1
    }),
    c.v / 4,
    rel({ x: c.x + t.x - q.x, z: c.z + t.z - q.z }),
    rel(p),
    (track.radius(c.x, c.z) - 1) / track.width,
  ]
}
export function control(g, input) {
  let h = 0
  return [0, 1, 2].map(() =>
    Math.tanh(input.reduce((acc, x) => acc + x * g[h++], g[h++])),
  )
}
export function drive(track, c, dt, manual) {
  if (c.dead || c.lap) return
  const [turn, gas, brake] = manual || control(c.g, sensors(track, c))
  c.v = clamp(
    c.v + (4 * Math.max(0, gas) - 6 * Math.max(0, brake) - 0.41 * c.v) * dt,
    0,
    4,
  )
  c.a += turn * (0.9 + 0.65 * c.v) * dt
  c.elapsed += dt
  c.idle += dt
  const x = c.x + Math.cos(c.a) * dt * c.v,
    z = c.z + Math.sin(c.a) * dt * c.v
  if (!track.valid(x, z)) {
    c.dead = true
    return
  }
  const d = track.angle(x, z) - track.angle(c.x, c.z)
  c.progress += Math.atan2(Math.sin(d), Math.cos(d)) / tau
  c.x = x
  c.z = z
  if (c.progress > c.best + 0.001) {
    c.idle = 0
    c.best = c.progress
  }
  if (c.progress >= (c.gate + 1) / 16) c.gate++
  if (c.gate === 16) c.lap = true
  else if (c.idle > 2.6 || c.elapsed >= 35) c.dead = true
}
export const merit = (c) =>
  c.gate * 10 + Math.min(1, c.best) * 100 + (c.lap ? 100 + 35 - c.elapsed : 0)
export function heat(track, size, seed, pool) {
  const rng = seeded(seed)
  const genes = () =>
    Array.from({ length: 30 }, (_, j) =>
      j === 10 ? 0.83 : j === 20 ? -0.75 : (rng() - 0.5) * 2,
    )
  return Array.from({ length: size }, (_, i) =>
    spawn(
      track,
      pool
        ? i < 2
          ? pool[i].g
          : cross(
              pool[Math.floor(rng() * size * 0.23)].g,
              pool[Math.floor(rng() * size * 0.23)].g,
              0.24,
              rng,
              4,
            )
        : genes(),
    ),
  )
}
export function evolve(track, cars, generation, n) {
  let best
  for (let k = 0; k < n; k++) {
    for (const c of cars) while (!c.dead && !c.lap) drive(track, c, 1 / 60)
    cars.sort((a, b) => merit(b) - merit(a))
    best = cars[0]
    cars = heat(track, cars.length, ++generation, cars)
  }
  return { cars, generation, best }
}
