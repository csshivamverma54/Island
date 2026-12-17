import * as T from 'three'
import { games } from './list'
export function hangar(K, p, items, low) {
  const {
    box,
    cyl,
    rod,
    mesh,
    group,
    metal,
    brass,
    wood,
    label,
    cream,
    pick,
    wire,
  } = K
  const white = new T.MeshBasicMaterial({ color: 0xffeaca }),
    iron = 0x455559,
    rock = 0x514d44
  box(p, 0, 1.7, -3.38, 9, 3.82, 0.35, metal)
  for (let j = -9; j < 10; j++) {
    const b = mesh(
      p,
      new T.DodecahedronGeometry(1, 0),
      j % 2 ? 0x716653 : rock,
      j * 0.49,
      3.28,
      -2.92,
    )
    b.rotation.set(j * 0.52, j, 0.28)
    b.scale.set(0.72, 0.65, 0.56)
  }
  for (const s of [-1, 1]) {
    for (let j = -3; j <= 3; j++) {
      const frame = group(p, s * 3.87, 0, j)
      box(frame, 0, 1.56, 0, 0.24, 3.2, 0.23, iron)
      rod(frame, [0, 2.51, 0], [-s * 0.98, 3.48, 0], 0.111, metal)
      box(frame, -s * 1.93, 3.52, 0, 3.88, 0.18, 0.237, iron)
      box(frame, -s * 1.98, 3.41, 0, 1.78, 0.055, 0.11, white)
      for (let i = 0; i < 6; i++)
        box(frame, -s * 2.25, 0.009, i * 0.14, 0.23, 0.015, 0.062, metal)
    }
    for (let i = 0; i < 3; i++)
      wire(
        p,
        [
          [s * 3.6, 3.16 - i * 0.14, 2],
          [s * 3.41, 3.06 - i * 0.14, -1],
          [s * 2.16, 2.97 - i * 0.14, -2.44],
          [s * 1.47, 3.36, -3],
        ],
        0.04,
        i === 1 ? brass : metal,
      )
    const fan = group(p, s * 3.12, 2.84, -2.45)
    cyl(fan, 0, 0, 0, 0.42, 0.125, metal, 0.42, 36).rotation.x = Math.PI / 2
    const blades = group(fan, 0, 0, 0.093)
    blades.userData.dynamic = true
    for (let j = 0; j < 4; j++)
      box(blades, 0, 0, 0, 0.095, 0.75, 0.02, iron).rotation.z =
        (j * Math.PI) / 4
    K.animations.push((t) => (blades.rotation.z = t * 1.47))
    for (let i = -3; i < 4; i++)
      rod(
        fan,
        [i * 0.091, -0.31, 0.116],
        [i * 0.091, 0.31, 0.116],
        0.009,
        brass,
      )
  }
  cyl(p, 0, 0.035, 0.18, 1.66, 0.069, metal, 1.66, 64)
  cyl(p, 0, 0.077, 0.18, 1.606, 0.03, iron, 1.606, 64)
  for (const r of [1.41, 1.6])
    mesh(
      p,
      new T.TorusGeometry(r, 0.015, 5, 72),
      r > 1.5 ? brass : white,
      0,
      0.096,
      0.18,
    ).rotation.x = Math.PI / 2
  const lift = pick(group(p, 0, 0.109, 0.14), 6)
  label(
    lift,
    0,
    0.002,
    0,
    1.82,
    0.63,
    'AI   /   ARENA',
    'LEARNING LAB   ↗',
    '#22373b',
    '#f4dca8',
  ).rotation.x = -Math.PI / 2
  games.forEach(([id, title, goal, col], i) => {
    const a = (i - 2.5) * 0.412,
      g = group(p, 3.09 * Math.sin(a), 0, 0.42 - 3.09 * Math.cos(a), -a)
    const light = new T.MeshBasicMaterial({ color: col })
    box(g, 0, 1.36, 0, 1.27, 2.74, 0.25, metal, 0.04)
    const doors = [-1, 1].map((s) => {
      box(g, 0.562 * s, 1.22, 0.162, 0.095, 2.35, 0.21, iron)
      box(g, 0.561 * s, 1.46, 0.28, 0.029, 1.42, 0.034, light)
      const panel = group(g, s * 0.245, 1.13, 0.163)
      panel.userData.dynamic = true
      box(panel, 0, 0, 0, 0.481, 2.2, 0.063, 0x506267, 0.028)
      for (let x = -2; x <= 2; x++)
        box(
          panel,
          0,
          0.14 * x - 0.58,
          0.045,
          0.354,
          0.031,
          0.037,
          x === -2 ? brass : metal,
        )
      box(panel, 0, 0.236, 0.034, 0.403, 0.59, 0.041, 0x10282c, 0.03)
      return panel
    })
    const sign = label(
      g,
      0,
      2.384,
      0.27,
      1.18,
      0.37,
      title.toUpperCase(),
      'TEST BAY   /   0' + (i + 1),
      '#10242b',
      col,
    )
    const marker = label(
      g,
      0,
      1.346,
      0.256,
      0.692,
      0.47,
      '0' + (i + 1),
      '',
      '#13282c',
      col,
    )
    for (let j = 0; j < 3; j++)
      box(g, 0, 0.046, 0.32 + j * 0.144, 0.93, 0.031, 0.047, light)
    for (const side of [-1, 1]) {
      cyl(g, side * 0.511, 0.252, 0.552, 0.047, 0.504, metal)
      cyl(g, side * 0.511, 0.481, 0.552, 0.054, 0.075, brass)
    }
    pick(
      g,
      i,
      (f) => {
        doors.forEach(
          (d, j) => (d.position.x = (j ? 1 : -1) * (0.245 + f * 0.441)),
        )
        marker.visible = f < 0.18
      },
      2.46,
    )
  })
  if (!low) {
    const dust = new T.BufferGeometry()
    dust.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        Array.from(
          { length: 264 },
          (_, j) => Math.sin(j * 29) * (j % 3 === 1 ? 1.58 : 3.3),
        ),
        3,
      ),
    )
    const cloud = new T.Points(
      dust,
      new T.PointsMaterial({
        color: 0xffe9b1,
        size: 0.011,
        transparent: true,
        opacity: 0.45,
      }),
    )
    K.scene.add(cloud)
    K.animations.push((t) => {
      cloud.position.y = 1.75 + 0.22 * Math.sin(t * 0.43)
      cloud.rotation.y = t * 0.029
    })
  }
}
