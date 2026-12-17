import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import {
  decision,
  learn,
  Learner,
  maze,
  seeded,
  shortest,
  transition,
} from '../src/arena/learning.js'
import { chooseMove, memoryChoice, moves, won } from '../src/arena/search.js'
import { cost, fitness, cross, ecosystem } from '../src/arena/genetics.js'
import { preprocess, infer, adapt } from '../src/arena/digits.js'
import {
  circuit,
  spawn,
  heat,
  evolve,
  drive,
  tracks,
  merit,
} from '../src/arena/motors.js'
import { colony, distance, partition } from '../src/arena/colony.js'
test('Q transitions, pickup mask, terminal targets and exploration', () => {
  const m = maze()
  expect(transition(m, m.start, 3).reward).toBe(-5)
  expect(transition(m, 1, 1).reward).toBe(-1)
  expect(transition(m, 1, 2).reward).toBe(-10)
  const e = transition(m, 35, 1)
  expect(e.reward).toBe(6)
  expect(transition(m, transition(m, e.next, 3).next, 1).reward).toBe(-1)
  const t = transition(m, 5, 1)
  expect(t.terminal).toBe(true)
  const q = new Float32Array(196).fill(50)
  learn(q, 5, 1, t, 1)
  expect(q[21]).toBe(100)
  expect(decision(q, 5, 0, () => 0.9)).toBe(1)
  expect(decision(q, 5, 1, () => 0.9)).toBe(3)
  m.cells[13] = 3
  expect(transition(m, 5, 1).terminal).toBe(false)
  expect(transition(m, transition(m, 6, 2).next, 0).terminal).toBe(true)
})
test('learn from zero on six seeds and benchmark separately', () => {
  for (let i = 1; i <= 6; i++) {
    const m = maze(),
      a = new Learner(m, seeded(i))
    expect(a.evaluate().won).toBe(false)
    while (a.episode < 300) a.tick()
    const e = a.evaluate()
    expect(e.won).toBe(true)
    expect(e.steps).toBe(shortest(m).length - 1)
    expect(shortest(m, true).length).toBe(e.steps + 1)
  }
})
test('expert never loses against any first player line, blocks and wins', () => {
  expect(chooseMove([1, 1, 0, 0, 2, 0, 0, 0, 0]).move).toBe(2)
  expect(chooseMove([2, 2, 0, 1, 1, 0, 0, 0, 1]).move).toBe(2)
  expect(chooseMove([2, 2, 2, 1, 1, 0, 0, 0, 1]).move).toBe(-1)
  const visit = (b) => {
    if (won(b)) {
      expect(won(b)).not.toBe(1)
      return
    }
    for (const j of moves(b)) {
      const next = b.slice()
      next[j] = 1
      if (!won(next)) next[chooseMove(next).move] = 2
      visit(next)
    }
  }
  visit(Array(9).fill(0))
  let board = Array(42).fill(0)
  board.fill(2, 35, 38)
  expect(moves(board)).not.toContain(35)
  expect(chooseMove(board, 2).move).toBe(38)
  expect(
    memoryChoice(
      [3, 4, 7],
      new Map([
        [1, 'a'],
        [4, 'a'],
      ]),
      1,
    ).move,
  ).toBe(4)
})
test('inheritance, mutation, environmental cost and selection', () => {
  const a = [0.6, 0.7, 0.8, 0.2],
    b = [0.2, 0.4, 0.5, 0.3]
  expect(cross(a, b, 0, () => 0.1)).toEqual(a)
  expect(cross(a, b, 1, () => 0.1)).not.toEqual(a)
  expect(cost(a, 1)).toBeGreaterThan(cost(a, 0))
  expect(fitness({ eaten: 2, age: 1, energy: 10 })).toBeCloseTo(19.43)
  const e = ecosystem(seeded(), 500)
  expect(e.agents.length).toBe(48)
  for (let i = 0; i < 1100; i++) e.step(1 / 60)
  expect(e.generation).toBeGreaterThan(1)
  expect(e.history[0].champion).toHaveLength(6)
})
test('exported network, centered samples, labeled inference and adaptation', () => {
  const load = (p) => JSON.parse(readFileSync(p))
  const m = load('public/arena/digits.json'),
    samples = load('tests/digits.json')
  expect(preprocess(Array(64).fill(0), 8)).toBeNull()
  const b = Array(64).fill(0)
  b[11] = 1
  expect(preprocess(b, 8)).toEqual(preprocess(b.slice(1).concat(0), 8))
  let n = 0
  for (const [label, data] of samples) {
    const x = preprocess(data, 8),
      { p } = infer(m, x)
    if (p.indexOf(Math.max(...p)) === label) n++
  }
  expect(n).toBeGreaterThanOrEqual(36)
  const x = preprocess(samples[0][1], 8),
    target = (samples[0][0] + 1) % 10,
    before = infer(m, x).p[target]
  adapt(m, x, target)
  expect(infer(m, x).p[target]).toBeGreaterThan(before)
})
test('drivers collide, stall, pass ordered gates and improve through reproduction', () => {
  const t = circuit(tracks[2]),
    c = spawn(t, [])
  drive(t, c, 1 / 60, [1, 1, 0])
  expect(c.v).toBeGreaterThan(0)
  expect(c.a).toBeGreaterThan(Math.PI / 2)
  c.a = 0
  for (let i = 0; i < 200; i++) drive(t, c, 1 / 60, [0, 1, 0])
  expect(c.dead).toBe(true)
  expect(c.lap).toBe(false)
  const parked = spawn(t, [])
  for (let i = 0; i < 170; i++) drive(t, parked, 1 / 60, [0, 0, 0])
  expect(parked.dead).toBe(true)
  const initial = heat(t, 24, 77),
    one = evolve(t, initial, 0, 1)
  expect(one.cars[0].g).toEqual(one.best.g)
  expect(initial.some((a) => a.g.join() === one.cars[7].g.join())).toBe(false)
  const trained = evolve(t, one.cars, 1, 14)
  expect(merit(trained.best)).toBeGreaterThan(merit(one.best))
  const driver = spawn(t, trained.best.g),
    gates = []
  while (!driver.dead && !driver.lap) {
    let n = driver.gate
    drive(t, driver, 1 / 60)
    if (driver.gate > n) gates.push(driver.gate)
  }
  expect(driver.lap).toBe(true)
  expect(gates).toEqual(Array.from({ length: 16 }, (_, i) => i + 1))
})
test('neighborhood, scent decay, resource discovery, limits and transport', () => {
  const points = [
    { x: 0, z: 0 },
    { x: 0.6, z: 0 },
    { x: 3, z: 3 },
  ]
  expect(partition(points)(points[0], 1)).toEqual([points[1]])
  const { s, step, resize } = colony(1, seeded(), 24)
  resize(500)
  expect(s.agents.length).toBe(24)
  s.map[0] = 1
  Object.assign(s.agents[0], s.food[0])
  Object.assign(s.agents[1], s.rocks[0])
  step(1 / 60)
  expect(s.map[0]).toBeLessThan(1)
  expect(s.found).toBe(1)
  expect(distance(s.agents[1], s.rocks[0])).toBeGreaterThan(0.51)
  const team = colony(2, seeded(), 4)
  team.s.food = [{ x: -2, z: 0 }]
  team.s.agents.slice(0, 2).forEach((c) => Object.assign(c, team.s.food[0]))
  for (let i = 0; i < 160; i++) team.step(1 / 60)
  expect(team.s.delivered).toBeGreaterThan(0)
})
