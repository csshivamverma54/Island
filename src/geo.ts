import { featured } from './catalog'
export const sites = [
  { path: '/about', name: 'Research headquarters', x: 10, z: 6, y: 15, r: 13 },
  {
    path: '/projects',
    name: 'Neural observatory',
    x: -25,
    z: -25,
    y: 44,
    r: 10,
  },
  {
    path: '/featured',
    name: 'Featured Project Pavilion',
    product: featured.name,
    x: 41,
    z: 27,
    y: 7,
    r: 10,
  },
  {
    path: '/innovation',
    name: 'Innovation Foundry',
    x: -37,
    z: 20,
    y: 9,
    r: 10,
  },
  {
    path: '/skills',
    name: 'Engineering workshop',
    x: 49,
    z: -18,
    y: 13,
    r: 10,
  },
  { path: '/education', name: 'Research library', x: -64, z: 4, y: 6, r: 8 },
  { path: '/experience', name: 'Experience tower', x: 26, z: -32, y: 20, r: 7 },
  {
    path: '/contact',
    name: 'Communication lighthouse',
    x: 76,
    z: 8,
    y: 6,
    r: 5,
  },
  {
    path: '/arena',
    name: 'Underground AI Arena',
    x: -6,
    z: -7,
    y: 16,
    r: 5,
  },
  { path: '/resume', name: 'Departure helipad', x: 14, z: 44, y: 5, r: 9 },
]
export const { sin, cos, hypot, abs, max, min, PI, exp } = Math
export const tau = PI * 2,
  clamp = (v: number, a = 0, b = 1) => max(a, min(v, b))
export function smooth(a: number, b: number, x: number) {
  let k = clamp((x - a) / (b - a))
  return k * k * (3 - 2 * k)
}
export function random(seed = 456) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}
export const river = (z: number) => -16 + sin((z - 8) * 0.095) * 3
export const riverLevel = (z: number) =>
  z < 7
    ? 22 + (7 - z) * 0.44
    : z < 11
      ? 22 - (z - 7) * 4.65
      : max(-0.1, 3.4 - (z - 11) * 0.078)
export function base(x: number, z: number) {
  let t = Math.atan2(z, x),
    d =
      1 -
      hypot(x / 91, z / 72) +
      0.07 * sin(5 * t) +
      0.068 * cos(3 * t) +
      0.038 * sin(9 * t) +
      0.024 * sin(0.45 * x + 0.23 * z) * cos(0.32 * z)
  let ridge = exp(-(((x + 23) / 42) ** 2 + ((z + 23) / 27) ** 2)),
    hill = exp(-(((x - 24) / 32) ** 2 + ((z + 26) / 22) ** 2))
  let n =
    sin(0.22 * x + 0.15 * z) * cos(0.24 * z) +
    0.5 * sin(0.49 * x - 0.34 * z) * cos(0.55 * z) +
    0.23 * sin(x + z) * cos(z * 1.5)
  let h =
    min(d * 14, 9) +
    smooth(0.08, 0.38, d) *
      (ridge * 32 +
        hill * 20 +
        max(0, n + 1) * (ridge * 2 + 0.85) +
        3 * cos(x * 0.1)) +
    n * 0.38
  for (const s of sites)
    h += (s.y - h) * smooth(s.r + 10, s.r, hypot(x - s.x, z - s.z))
  if (z > -19 && z < 61) {
    let w = 3.8 + 4 * exp(-(((z - 15) / 6) ** 2))
    h +=
      (riverLevel(z) - 1.4 - h) *
      smooth(w + 4, w - 1, abs(x - river(z))) *
      smooth(-14, -8, z) *
      smooth(61, 53, z)
  }
  if (z > 48 && z < 84) {
    h +=
      (max(-1.6, 4.6 - (z - 54) * 0.29) - h) *
      smooth(8, 2.5, abs(x - 5)) *
      smooth(48, 54, z) *
      smooth(84, 76, z)
  }
  if (z < 60) {
    for (let i = 0; i < roads.length - 1; i++) {
      let [[a, b], [c, d]] = roads[i],
        u = c - a,
        v = d - b,
        k = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v))
      let diff = (x - a - u * k) ** 2 + (z - b - v * k) ** 2
      if (diff >= 30) continue
      let e = roads[i][0][2],
        f = roads[i][1][2]
      h +=
        (e + (f - e) * k - h) *
        smooth(30, 2, diff) *
        (z > 2 ? smooth(4.6, 7.6, abs(x - river(z))) : 1)
    }
  }
  return h
}
export const doors = sites.map((s) => [s.x, s.z + s.r + 1, s.y])
export const roads: number[][][] = []
function trail(...points: number[][]) {
  for (let i = 1; i < points.length; i++) roads.push([points[i - 1], points[i]])
}
trail(
  doors[9],
  [5, 55, 4.45],
  [2, 42, 5],
  [4, 31, 9],
  doors[0],
  doors[2],
  [57, 35, 7],
  doors[7],
  [65, 13, 6],
  doors[4],
  [35, -8, 14],
  doors[6],
  doors[1],
  [-47, -9, 28],
  [-56, 14, 7],
  doors[5],
  [-53, 23, 7],
  doors[3],
  [-4, 26, 7],
  doors[0],
)
trail(doors[0], [-4, 18, 15], doors[8])
trail(doors[6], [27, 0, 16], [27, 18, 12], doors[0])
trail(doors[2], [53, 33, 7], [55, 17, 8], doors[4])
trail([5, 55, 4.45], [5, 79, 1.25])
export function pathDist(x: number, z: number) {
  let best = 999
  for (let [[a, b], [c, d]] of roads) {
    let u = c - a,
      v = d - b,
      k = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v))
    best = min(best, hypot(x - a - u * k, z - b - v * k))
  }
  return best
}
export function ground(x: number, z: number) {
  if (z >= 54 && z <= 79 && abs(x - 5) < 1.6)
    return max(1.25, 4.85 - (z - 54) * 0.29)
  if (x > -36 && x < -4 && abs(z - 31 + ((x + 37) * 5) / 33) < 1.6)
    return 9.15 - ((x + 37) * 2) / 33
  return base(x, z) + (pathDist(x, z) < 1.55 ? 0.15 : 0)
}
export function blocked(x: number, z: number) {
  return (
    ground(x, z) < 0.3 ||
    sites.some((s) => hypot(x - s.x, z - s.z) < s.r * 0.87 + 0.46)
  )
}
