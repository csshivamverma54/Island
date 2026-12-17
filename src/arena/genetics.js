export const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(x, max))
export const cross = (a, b, rate, rng, limit = 1) =>
  a.map((v, i) =>
    clamp(
      (rng() < 0.5 ? v : b[i]) + (rng() < rate ? (rng() - 0.5) * 0.44 : 0),
      limit === 1 ? 0 : -limit,
      limit,
    ),
  )
export function cost(g, env) {
  return (
    0.91 +
    g[0] ** 2 * (env === 1 ? 5 : 1.82) +
    g[1] * 0.82 +
    g[2] * 1.2 -
    0.57 * g[3]
  )
}
export function fitness(c) {
  return c.eaten * 9 + c.age * 0.43 + Math.max(c.energy, 0) * 0.1
}
export function ecosystem(rng, count = 18) {
  const world = {
    agents: [],
    food: [],
    rocks: [],
    rate: 0.15,
    env: 0,
    density: 32,
    generation: 1,
    history: [],
    age: 0,
    eaten: 0,
  }
  function spawn(g) {
    return {
      g,
      x: rng() * 9 - 4.5,
      z: rng() * 6 - 3,
      a: rng() * 6,
      energy: 51,
      eaten: 0,
      age: 0,
    }
  }
  function point() {
    return { x: rng() * 10 - 5, z: rng() * 7.8 - 3.9 }
  }
  function resize(n) {
    world.count = clamp(n, 4, 48)
    world.agents.length = Math.min(world.agents.length, world.count)
    while (world.agents.length < world.count)
      world.agents.push(spawn(Array.from({ length: 6 }, rng)))
  }
  resize(count)
  function generation() {
    const rows = world.agents.slice().sort((a, b) => fitness(b) - fitness(a))
    const survivors = rows.filter((c) => c.energy > 0)
    world.history.push({
      generation: world.generation,
      average: rows.reduce((s, c) => s + fitness(c), 0) / rows.length,
      survival: survivors.length / rows.length,
      champion: rows[0].g,
      fitness: fitness(rows[0]),
      consumed: world.eaten,
    })
    if (world.history.length > 24) world.history.shift()
    const pool = (survivors.length ? survivors : rows).slice(
      0,
      Math.max(2, Math.ceil(rows.length * 0.38)),
    )
    const parent = () => pool[Math.floor(rng() * pool.length)].g
    world.agents = rows.map((c, i) =>
      spawn(
        i === 0
          ? pool[0].g.slice()
          : cross(parent(), parent(), world.rate, rng),
      ),
    )
    world.generation++
    world.age = world.eaten = 0
  }
  function step(dt) {
    if (world.food.length < world.density && rng() < dt * 11)
      world.food.push(point())
    for (const c of world.agents) {
      if (c.energy <= 0) continue
      c.age += dt
      const [speed, sight, size, efficiency, turn, seek] = c.g
      let near = null,
        best = 0.64 + sight * 3.43
      for (const food of world.food) {
        const d = Math.hypot(food.x - c.x, food.z - c.z)
        if (d < best) {
          best = d
          near = food
        }
      }
      if (near && best < 0.18 + size * 0.18) {
        world.food.splice(world.food.indexOf(near), 1)
        c.energy += 13
        world.eaten++
        c.eaten++
      } else if (near) {
        const d = Math.atan2(near.z - c.z, near.x - c.x) - c.a
        c.a +=
          clamp(
            Math.atan2(Math.sin(d), Math.cos(d)),
            -dt * (1 + turn * 5),
            dt * (1 + turn * 5),
          ) *
          (0.3 + seek)
      } else c.a += dt * 1.2 * Math.sin(c.age * 1.5 + turn * 7)
      const v = (0.63 + speed * 1.44) * (1 - 0.37 * efficiency) * dt
      const x = c.x + Math.cos(c.a) * v,
        z = c.z + Math.sin(c.a) * v
      if (
        Math.abs(x) > 5.46 ||
        Math.abs(z) > 4.08 ||
        world.rocks.some(
          (r) => Math.hypot(r.x - x, r.z - z) < 0.44 + size * 0.13,
        )
      )
        c.a += 1.3
      else {
        c.x = x
        c.z = z
      }
      c.energy -= dt * cost(c.g, world.env)
    }
    world.age += dt
    if (world.age > 17 || world.agents.every((c) => c.energy <= 0)) generation()
  }
  world.food = Array.from({ length: world.density }, point)
  return Object.assign(world, { step, resize, point })
}
