import { clamp } from './genetics.js'
export const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z)
const cell = (p) => Math.floor(p.x + 6) + 16 * Math.floor(p.z + 5)
export const slot = (p) =>
  clamp(Math.floor((p.x + 6) * 4), 0, 47) +
  48 * clamp(Math.floor((p.z + 4.5) * 4), 0, 35)
export function partition(agents) {
  const cells = new Map()
  for (const a of agents) {
    const i = cell(a)
    if (!cells.has(i)) cells.set(i, [])
    cells.get(i).push(a)
  }
  return (a, r) => {
    const n = Math.ceil(r),
      out = [],
      i = cell(a)
    for (let x = -n; x <= n; x++)
      for (let z = -n; z <= n; z++) {
        const neighbors = cells.get(i + x + z * 16)
        if (neighbors)
          for (const b of neighbors)
            if (b !== a && distance(a, b) < r) out.push(b)
      }
    return out
  }
}
export function colony(mode, rand, limit = 128) {
  const home = { x: -4.3, z: 0.25 },
    s = {
      home,
      mode,
      agents: [],
      rocks: [{ x: 0, z: 0 }],
      food: [
        { x: 3.6, z: -2 },
        { x: 4, z: 2 },
      ],
      target: { x: 3, z: 0 },
      map: new Float32Array(1728),
      radius: 1.45,
      power: 1.5,
      evap: 0.24,
      speed: 1.35,
      delivered: 0,
      found: 0,
      route: [],
    }
  function resize(n) {
    n = clamp(n, 2, limit)
    s.agents.length = Math.min(s.agents.length, n)
    while (s.agents.length < n)
      s.agents.push({
        x: home.x + rand() - 0.5,
        z: rand() * 2 - 1,
        a: rand() * 5 - 2.5,
        bag: false,
        path: [],
        timer: 0,
      })
  }
  resize(Math.min(limit, 56))
  function turn(a, u, v, dt) {
    const diff = Math.atan2(v, u) - a.a
    a.a += clamp(Math.atan2(Math.sin(diff), Math.cos(diff)), -dt * 7, dt * 7)
  }
  function tick(dt) {
    const nearby = partition(s.agents)
    for (let i = 0; i < s.map.length; i++) s.map[i] *= 1 - s.evap * dt
    for (const a of s.agents) {
      const flock = nearby(a, s.radius)
      let u = Math.cos(a.a),
        v = Math.sin(a.a)
      if (!mode) {
        u += (s.target.x - a.x) * s.power * 0.25
        v += (s.target.z - a.z) * s.power * 0.25
        for (const b of flock) {
          const dx = b.x - a.x,
            dz = b.z - a.z,
            k = distance(a, b) < 0.47 ? -8 : 0.57
          u += dx * k + Math.cos(b.a) * 0.38
          v += dz * k + Math.sin(b.a) * 0.38
        }
      } else if (mode === 2) {
        const source =
          s.food.find((p) => distance(p, a) < s.radius) ||
          flock.find((b) => b.call && distance(b.call, b) < s.radius)?.call
        a.call = source
        if (source) {
          u = (source.x - a.x) * s.power
          v = (source.z - a.z) * s.power
          if (distance(source, a) < 0.36) u = v = 0
        } else {
          a.a += (rand() - 0.5) * 0.4
        }
      } else {
        const dest = a.bag
          ? home
          : s.food.find((p) => distance(p, a) < s.radius)
        if (dest) {
          u = (dest.x - a.x) * s.power
          v = (dest.z - a.z) * s.power
          if (distance(dest, a) < 0.42) {
            if (a.bag) {
              s.delivered++
              a.bag = false
              a.a += Math.PI
              if (!s.route.length || a.path.length < s.route.length)
                s.route = a.path
              a.path = []
            } else {
              a.bag = true
              s.found++
              a.a += Math.PI
            }
          }
        } else {
          a.timer -= dt
          if (a.timer <= 0) {
            a.timer = 0.18
            const options = [-0.83, -0.36, 0, 0.36, 0.83].map((d) => {
              const p = {
                x: a.x + 0.45 * Math.cos(a.a + d),
                z: a.z + 0.45 * Math.sin(a.a + d),
              }
              return {
                d,
                w: 0.22 + (d === 0 ? 0.65 : 0) + s.map[slot(p)] * s.power,
              }
            })
            let pick = rand() * options.reduce((n, k) => n + k.w, 0)
            for (let o of options)
              if ((pick -= o.w) <= 0) {
                a.a += o.d
                break
              }
          }
          u = Math.cos(a.a)
          v = Math.sin(a.a)
        }
        if (a.bag) {
          const k = slot(a)
          s.map[k] = Math.min(4, s.map[k] + dt * 1.6)
          if (a.path.at(-1) !== k && a.path.length < 512) a.path.push(k)
        }
      }
      for (let p of s.rocks) {
        const d = distance(p, a)
        if (d < 1) {
          u += (a.x - p.x) * 9 - (a.z - p.z) * 4
          v += (a.z - p.z) * 9 + (a.x - p.x) * 4
        }
      }
      turn(a, u, v, dt)
      const speed =
        mode === 2 && a.call && distance(a.call, a) < 0.34
          ? 0
          : s.speed * (a.bag ? 0.87 : 1) * dt
      a.x += Math.cos(a.a) * speed
      a.z += Math.sin(a.a) * speed
      if (Math.abs(a.x) > 5.56) {
        a.x = clamp(a.x, -5.56, 5.56)
        a.a = Math.PI - a.a
      }
      if (Math.abs(a.z) > 4.03) {
        a.z = clamp(a.z, -4.03, 4.03)
        a.a = -a.a
      }
      for (let p of s.rocks) {
        const d = distance(a, p)
        if (d < 0.52) {
          const dir = Math.atan2(a.z - p.z, a.x - p.x)
          a.x = p.x + 0.52 * Math.cos(dir)
          a.z = p.z + 0.52 * Math.sin(dir)
          a.a = dir + 1.2
        }
      }
    }
  }
  function transport(dt) {
    // Agents relay a local call. Two docked agents form one rigid load.
    for (const f of s.food) {
      const dock = s.agents.filter((a) => distance(a, f) < 0.52).slice(0, 2)
      if (dock.length === 2) {
        const a = Math.atan2(home.z - f.z, home.x - f.x)
        const obstacle = s.rocks.find(
          (r) =>
            distance(r, f) < 1.14 &&
            (r.x - f.x) * Math.cos(a) + (r.z - f.z) * Math.sin(a) > 0,
        )
        const dir = obstacle
          ? Math.atan2(f.z - obstacle.z, f.x - obstacle.x) + 1.39
          : a
        f.x += dt * s.speed * 0.72 * Math.cos(dir)
        f.z += dt * s.speed * 0.72 * Math.sin(dir)
        dock.forEach((p, i) => {
          p.x = f.x + Math.cos(dir + 1.57) * (i ? -0.28 : 0.28)
          p.z = f.z + Math.sin(dir + 1.57) * (i ? -0.28 : 0.28)
          p.a = dir
        })
        if (distance(f, home) < 0.6) {
          s.delivered++
          f.x = 4
          f.z = rand() * 6 - 3
        }
      }
    }
  }
  return {
    s,
    resize,
    step(dt) {
      tick(dt)
      if (mode === 2) transport(dt)
    },
  }
}
