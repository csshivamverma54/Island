import * as T from 'three'
export function office(K, p) {
  const {
    box,
    cyl,
    ball,
    rod,
    group,
    pick,
    chair,
    lamp,
    plant,
    shelf,
    desk,
    book,
    label,
    computer,
    wood,
    oak,
    metal,
    paper,
    brass,
    red,
    sea,
    animations,
  } = K
  const d = desk(p, 0, 0.29, 2.97, 1.26)
  const plate = group(d, -0.56, 0, 0.522)
  box(plate, 0, 0.094, 0, 0.86, 0.176, 0.063, brass, 0.012)
  label(plate, 0, 0.095, 0.033, 0.815, 0.15, 'Shivam Verma')
  pick(plate, 0, null, 1.06)
  const notes = book(d, 0.59, 0, 0.28, 'Field journal')
  pick(notes, 1, notes.userData.open, 1.26)
  pick(shelf(p, -2.92, -1.48, 0.37, 1.63), 2, null, 3.1)
  pick(
    computer(d, -0.3, -0.32, 'Project directory', 'AI / ML   •   ISLAND'),
    3,
    null,
    1.7,
  )
  const camera = group(d, 1.21, 0, -0.32, -0.36)
  box(camera, 0, 0.326, 0, 0.273, 0.149, 0.164, metal, 0.027)
  cyl(camera, 0, 0.324, 0.115, 0.059, 0.108, brass).rotation.x = Math.PI / 2
  cyl(camera, 0, 0.324, 0.175, 0.051, 0.03, 0x071624).rotation.x = Math.PI / 2
  for (let i = -1; i <= 1; i++)
    rod(
      camera,
      [0, 0.27, 0],
      [i * 0.133, 0, i === 0 ? -0.16 : 0.097],
      0.012,
      metal,
    )
  pick(camera, 4, null, 0.83)
  const board = group(p, 2.38, 1.72, -1.8, -0.38)
  for (const s of [-1, 1])
    rod(board, [s * 0.65, -1.63, 0], [s * 0.65, 0.55, 0], 0.027, oak)
  box(board, 0, 0, 0, 1.78, 1.24, 0.06, wood, 0.022)
  label(
    board,
    0,
    0,
    0.032,
    1.68,
    1.14,
    'Computer vision',
    'LANDMARKS    →    WORDS',
    '#f9edcf',
    '#204a4b',
  )
  for (let i = 0; i < 4; i++)
    box(
      board,
      -0.59 + i * 0.4,
      -0.38,
      0.044,
      0.21,
      0.19,
      0.009,
      [0xf0a96a, 0x9dcad5, 0xffcd70, 0xffd877][i],
    ).rotation.z = i * 0.09 - 0.11
  pick(board, 5, null, 2.74)
  const radio = group(d, -1.19, 0, 0.18, 0.3)
  box(radio, 0, 0.12, 0, 0.31, 0.24, 0.16, sea, 0.024)
  for (let i = 0; i < 8; i++)
    box(radio, -0.079, 0.061 + i * 0.017, 0.084, 0.09, 0.009, 0.005, brass)
  rod(radio, [-0.125, 0.2, 0], [-0.16, 0.45, 0], 0.006, metal)
  ball(radio, 0.073, 0.114, 0.084, 0.04, 0.04, 0.02, brass)
  pick(radio, 6, null, 0.86)
  const balcony = group(p, 0.42, 0, -3.53)
  box(balcony, 0, 1, 0, 6.45, 0.08, 0.13, wood)
  for (let j = -6; j <= 6; j++) cyl(balcony, j * 0.52, 0.51, 0, 0.024, 1, metal)
  pick(balcony, 7, null, 2)
  chair(p, -1.37, -0.64, 1.08)
  lamp(d, -1.22, 0, -0.35)
  plant(d, 0.41, 0, -0.41, 0.29)
  plant(p, -2.18, -0.015, -0.61, 1.25)
  plant(p, 2.76, 0, -0.43, 1.04)
  plant(p, 2.55, 0, 1.66, 0.95)
  plant(p, -2.4, 0, 1.45, 1.24)
  const mug = group(d, 1.07, 0, 0.29)
  cyl(mug, 0, 0.092, 0, 0.085, 0.18, paper, 0.074)
  cyl(mug, 0, 0.184, 0, 0.074, 0.004, 0x42230d)
  K.wire(
    mug,
    [
      [0.071, 0.04, 0],
      [0.131, 0.077, 0],
      [0.13, 0.125, 0],
      [0.08, 0.141, 0],
    ],
    0.013,
    paper,
  )
  for (let i = 0; i < 4; i++) {
    const steam = ball(
      mug,
      0,
      0.2,
      0,
      0.028,
      0.055,
      0.025,
      new T.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      }),
    )
    steam.userData.dynamic = true
    animations.push((t) => {
      const f = (t * 0.59 + i * 0.25) % 1
      steam.position.set(Math.sin(f * 7) * 0.033, 0.21 + f * 0.26, 0)
      steam.material.opacity = 0.16 * (1 - f)
    })
  }
  for (let i = 0; i < 3; i++)
    rod(
      d,
      [0.24, 0.017, 0.14 + i * 0.045],
      [0.21, 0.017, 0.47 + i * 0.045],
      0.009,
      i === 1 ? red : brass,
    )
  for (let j = 0; j < 3; j++)
    box(
      d,
      -0.68,
      0.009 + j * 0.004,
      0.24,
      0.41,
      0.006,
      0.26,
      paper,
    ).rotation.y = j * 0.16
  const headphones = group(d, -0.95, 0, -0.1)
  K.wire(
    headphones,
    [
      [-0.12, 0.07, 0],
      [-0.12, 0.19, 0],
      [0, 0.26, 0],
      [0.12, 0.19, 0],
      [0.12, 0.07, 0],
    ],
    0.014,
    metal,
  )
  for (const s of [-1, 1])
    ball(headphones, s * 0.108, 0.076, 0, 0.036, 0.079, 0.062, metal)
  const mat = box(p, 0, 0.009, 0.3, 3.96, 0.018, 2.53, sea)
  for (let i of [-1, 1])
    box(p, 0, 0.02, 0.3 + i * 1.15, 3.91, 0.008, 0.022, brass)
}
