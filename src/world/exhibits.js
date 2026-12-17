import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { base, sites } from '../geo'
import { V } from './studio'
import { instrument } from './instrument'

export function exhibits(K, p, k, items) {
  const {
    group,
    box,
    cyl,
    ball,
    rod,
    wire,
    plant,
    desk,
    chair,
    lamp,
    shelf,
    computer,
    book,
    label,
    pick,
    animations,
    wood,
    oak,
    metal,
    cream,
    brass,
    red,
    sea,
    paper,
  } = K
  function volume(g, i) {
    return pick(g, i, g.userData.open, 1.31)
  }
  function plaque(g, i, title = items[i].name, w = 1) {
    box(g, 0, 0.096, 0, w, 0.19, 0.045, brass, 0.012)
    label(g, 0, 0.097, 0.024, w - 0.032, 0.158, title)
    return pick(g, i, null, 1.6)
  }
  function stand(x, z, i, title) {
    const g = group(p, x, 0, z, -x * 0.19)
    cyl(g, 0, 0.07, 0, 0.46, 0.14, metal, 0.52)
    cyl(g, 0, 0.47, 0, 0.26, 0.76, cream, 0.39)
    cyl(g, 0, 0.87, 0, 0.55, 0.11, oak, 0.47)
    cyl(g, 0, 0.94, 0, 0.52, 0.03, brass)
    const sign = group(g, 0, 0.68, 0.49)
    plaque(sign, i, title, 0.92)
    pick(g, i, null, 2.24)
    return group(g, 0, 0.955, 0)
  }
  function rig(g, x, z) {
    const o = group(g, x, 0, z, -x * 0.49)
    for (let i = 0; i < 3; i++)
      rod(
        o,
        [0, 1.46, 0],
        [0.34 * Math.cos(i * 2.094), 0, 0.34 * Math.sin(i * 2.094)],
        0.022,
        metal,
      )
    box(o, 0, 1.52, 0, 0.34, 0.21, 0.32, cream, 0.035)
    cyl(o, 0, 1.51, 0.225, 0.086, 0.18, metal).rotation.x = Math.PI / 2
    ball(o, 0, 1.51, 0.32, 0.068, 0.068, 0.019, 0x316a8a)
    ball(o, 0.12, 1.59, 0.17, 0.015, 0.015, 0.018, red)
    return o
  }
  function bars(g, n = 6) {
    for (let j = 0; j < n; j++) {
      const h = [0.32, 0.55, 0.39, 0.71, 0.5, 0.78][j % 6]
      box(
        g,
        (j - (n - 1) / 2) * 0.13,
        h / 2,
        0,
        0.104,
        h,
        0.2,
        j % 2 ? sea : red,
        0.015,
      )
    }
  }
  function archive(g) {
    for (let j = 0; j < 9; j++) {
      const h = 0.43 + 0.08 * (j % 3)
      box(
        g,
        (j - 4) * 0.084,
        h / 2,
        0,
        0.08,
        h,
        0.31,
        j % 3 === 1 ? red : metal,
        0.01,
      )
      box(g, (j - 4) * 0.084, 0.12, 0.156, 0.06, 0.036, 0.012, paper)
    }
  }
  function servers(x, z) {
    const g = group(p, x, 0, z, -x * 0.14)
    box(g, 0, 1.22, 0, 0.91, 2.44, 0.73, metal, 0.046)
    for (let i = 0; i < 13; i++) {
      box(g, 0, 0.21 + i * 0.164, 0.386, 0.77, 0.13, 0.08, 0x344954, 0.012)
      for (let j = 0; j < 6; j++)
        box(
          g,
          -0.29 + j * 0.069,
          0.21 + i * 0.164,
          0.43,
          0.032,
          0.068,
          0.01,
          0x172733,
        )
      box(
        g,
        0.29,
        0.21 + i * 0.164,
        0.43,
        0.097,
        0.018,
        0.014,
        new T.MeshBasicMaterial({ color: i % 3 ? 0x66e2ad : 0xfbb152 }),
      )
    }
    return g
  }
  function hand(g) {
    const frame = group(g, 0, 0, 0)
    frame.userData.dynamic = true
    const skin = 0xe2aa76
    ball(frame, 0, 0.38, 0, 0.325, 0.36, 0.13, skin)
    cyl(frame, 0, 0.12, 0, 0.18, 0.31, skin, 0.132)
    let joints = []
    const node = new T.MeshBasicMaterial({ color: 0xffef93 })
    for (let i = 0; i < 5; i++) {
      const x = [-0.235, -0.208, -0.048, 0.112, 0.241][i],
        y = [0.27, 0.59, 0.64, 0.604, 0.534][i]
      let bone = group(frame, x, y, 0.014)
      bone.rotation.z = [0.84, 0.115, 0, -0.08, -0.22][i]
      rod(frame, [0, 0.09, 0.142], [x, y, 0.13], 0.009, sea)
      const chain = []
      for (let j = 0; j < 3; j++) {
        const h = [0.185, 0.211, 0.24, 0.21, 0.163][i] * [1, 0.71, 0.63][j],
          r = 0.065 - j * 0.008
        cyl(bone, 0, h / 2, 0, r * 0.86, h, skin, r)
        ball(bone, 0, 0, 0, r, r, r, skin)
        ball(bone, 0, 0, 0.094, 0.026, 0.026, 0.026, node)
        rod(bone, [0, 0, 0.083], [0, h, 0.083], 0.009, sea)
        chain.push(bone)
        bone = group(bone, 0, h, 0)
      }
      ball(bone, 0, 0, 0, 0.044, 0.044, 0.044, skin)
      ball(bone, 0, 0, 0.083, 0.022, 0.022, 0.022, node)
      joints.push(chain)
    }
    ball(frame, 0, 0.09, 0.147, 0.026, 0.026, 0.026, node)
    let curl = 0.23,
      angle = 0,
      play = true
    K.simulate = ({ value, rotation = 0, playing = false }) => {
      curl = value
      angle = rotation
      play = playing
    }
    animations.push((t, id, reduced) => {
      const v = play && !reduced ? 0.28 + 0.27 * Math.sin(t * 1.95) : curl
      frame.rotation.y =
        angle + (play && !reduced ? 0.3 * Math.sin(t * 0.77) : 0)
      joints.forEach((row, i) =>
        row.forEach(
          (m, j) =>
            (m.rotation.x = v * (i === 0 ? 0.55 : 1) * [0.66, 1.42, 1.02][j]),
        ),
      )
    })
  }
  if (k === 'lab') {
    for (let j = 0; j < 3; j++)
      cyl(
        p,
        0,
        0.04 + j * 0.085,
        -0.35,
        3.41 - j * 0.16,
        0.085,
        j === 1 ? brass : metal,
        3.45 - j * 0.16,
        64,
      )
    const arc = group(p, 0, 3.08, 0)
    arc.userData.dynamic = true
    for (let i = 0; i < 8; i++) {
      const a = group(arc, 0, 0, 0, i * 0.393)
      K.mesh(
        a,
        new T.TorusGeometry(4.24, 0.055, 6, 48, Math.PI),
        cream,
        0,
        0,
        0,
      )
    }
    animations.push((t) => (arc.rotation.y = 0.045 * Math.sin(t * 0.29)))
    const scope = group(p, 0, 1.98, -2.27, 0.45)
    scope.userData.dynamic = true
    scope.scale.setScalar(0.33)
    cyl(p, 0, 0.64, -2.27, 0.35, 0.8, cream, 0.61)
    K.model = new GLTFLoader()
      .loadAsync('/assets/telescope.glb')
      .then((asset) => {
        scope.add(asset.scene)
      })
    animations.push(
      (t) => (scope.rotation.y = 0.45 + 0.12 * Math.sin(t * 0.23)),
    )
    const raised = group(p, 0, 0.253, 0)
    p = raised
    hand(stand(-1.81, -0.26, 0, 'GestureBridge'))
    const g = stand(-0.69, 0.73, 1, 'Score prediction')
    bars(g)
    rod(g, [-0.46, 0.31, 0.14], [0.44, 0.88, 0.14], 0.018, cream)
    archive(stand(0.69, 0.73, 2, 'Netflix EDA'))
    bars(stand(1.81, -0.26, 3, 'Sales analytics'))
  } else if (k === 'hand') {
    const d = desk(p, 0, 0, 2.05, 1.26, cream)
    const model = group(d, 0, 0, 0)
    cyl(model, 0, 0.04, 0, 0.415, 0.08, metal)
    hand(model)
    pick(model, 0, null, 2.16)
    for (const s of [-1, 1]) {
      pick(rig(p, s * 1.45, 0.36), s === 1 ? 2 : 1, null, 1.58)
      const t = desk(p, s * 1.94, -1.76, 1.84, 0.91, cream)
      pick(
        computer(
          t,
          0,
          -0.21,
          s === 1 ? 'Flask API' : 'Text to sign',
          s === 1 ? 'REACT  /  MONGODB' : 'VIDEO PLAYBACK',
        ),
        s === 1 ? 4 : 3,
      )
      wire(
        p,
        [
          [s * 1.45, 0.04, 0.32],
          [s * 1.8, 0.03, -0.43],
          [s * 1.8, 0.03, -1.8],
          [s * 2.2, 0.83, -1.94],
        ],
        0.011,
        metal,
      )
    }
    const seq = group(d, 0, 0, 0.54)
    plaque(seq, 5, 'Camera   →   Landmarks   →   Speech', 1.74)
    for (let x = -4; x <= 4; x++)
      for (let z = 0; z < 2; z++)
        box(
          p,
          x * 0.21,
          0.007,
          1.2 + z * 0.21,
          0.208,
          0.012,
          0.208,
          (x + z) % 2 ? metal : cream,
        )
  } else if (k === 'score') {
    const d = desk(p, 0, 0.35, 3, 1.2)
    const pc = computer(
      d,
      -0.64,
      -0.29,
      'Score model',
      'HOURS   /   MARKS   /   PRACTICE',
    )
    pick(pc, 0, null, 1.73)
    const plot = group(d, 0.66, 0, -0.16)
    bars(plot)
    pick(plot, 1)
    volume(book(d, 0.34, 0, 0.29, 'Study notes', red), 2)
    const graph = group(p, 1.74, 1.54, -1.45, -0.44)
    box(graph, 0, 0, 0, 1.76, 1.25, 0.06, oak)
    label(
      graph,
      0,
      0,
      0.04,
      1.68,
      1.18,
      'Residuals',
      'OBSERVED   −   FITTED',
      '#fff3d2',
      '#27595c',
    )
    for (let i of [-1, 1])
      rod(graph, [i * 0.65, -1.54, 0], [i * 0.65, 0, 0], 0.04, wood)
    pick(graph, 3)
    box(d, 1.04, 0.029, 0.31, 0.26, 0.058, 0.39, metal, 0.027)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 5; j++)
        box(
          d,
          0.951 + i * 0.059,
          0.064,
          0.22 + j * 0.058,
          0.048,
          0.02,
          0.042,
          i === 3 ? red : cream,
        )
    lamp(d, -1.29, 0, -0.34)
    shelf(p, -2.51, -1.8, 0.47)
    chair(p, -1.52, -0.47, 0.65)
    plant(p, 2.15, 0, 1.3, 1.36)
  } else if (k === 'book') {
    for (let i of [-1, 1]) {
      shelf(p, 2.52 * i, -1.57, -i * 0.46, 1.93)
      shelf(p, 3.5 * i, 0.3, -i * 1.49, 1.87)
      plant(p, 2.31 * i, 0, 1.52, 1.3)
      chair(p, 1.86 * i, 0.78, -i * 1.35, red)
    }
    const d = desk(p, 0, 0.24, 3.04, 1.3, oak)
    for (let i = 0; i < 3; i++) {
      const g = book(
        d,
        (i - 1) * 0.71,
        0,
        0.24,
        ['B.Sc.', 'Google', 'IBM'][i],
        [sea, red, metal][i],
      )
      volume(g, i)
      const v = group(d, (i - 1) * 0.71, 0, -0.24)
      box(v, 0, 0.28, 0, 0.55, 0.56, 0.09, brass, 0.02)
      label(
        v,
        0,
        0.28,
        0.048,
        0.51,
        0.515,
        ['University', 'Analytics', 'AI & Cloud'][i],
        'RESEARCH LIBRARY',
        '#ffefd6',
        '#76421e',
      )
      pick(v, i, g.userData.open, 1.4)
    }
    for (let x of [-1.31, 1.13]) lamp(d, x, 0, -0.31)
    plaque(group(d, 0, -0.18, 0.66), 3, 'Experience gallery')
  } else if (k === 'chip') {
    const d = desk(p, 0, 0.18, 3.45, 1.21)
    pick(computer(d, -0.95, -0.28, 'Programming', 'PYTHON  /  C++  /  JAVA'), 0)
    pick(computer(d, 0.91, -0.28, 'ML workstation', 'DATA  /  MODELS'), 1)
    const arm = group(d, 0, 0, -0.18)
    cyl(arm, 0, 0.06, 0, 0.21, 0.12, metal)
    const pts = [
      [0, 0.12, 0],
      [-0.17, 0.62, 0],
      [0.17, 0.85, 0],
      [0.24, 0.57, 0.17],
    ]
    pts.forEach((a, i) => {
      ball(arm, ...a, 0.081, 0.082, 0.086, metal)
      if (i) rod(arm, pts[i - 1], a, 0.067, red)
    })
    pick(arm, 2)
    volume(book(d, 0, 0, 0.32, 'Web stack'), 3)
    pick(servers(-2.36, -0.61), 4)
    pick(servers(2.36, -0.61), 6)
    const side = desk(p, 0, -1.78, 2.74, 0.8, metal)
    pick(computer(side, 0, -0.14, 'Visualization', 'POWER BI  /  TABLEAU'), 5)
    plaque(group(d, 0, -0.18, 0.618), 7, 'Development tools')
    for (const i of [-1, 1])
      wire(
        p,
        [
          [i * 2, 0.13, -0.51],
          [i * 1.4, 0.06, -1.53],
          [i * 0.62, 0.043, -1.58],
          [0, 1, -1.92],
        ],
        0.016,
        red,
      )
  } else if (k === 'mission' || k === 'guide') {
    const guide = k === 'guide'
    if (guide) {
      const sign = group(p, 0, 0, 0.8)
      cyl(sign, 0, 0.4, 0, 0.125, 0.8, metal)
      for (let i = 0; i < 4; i++) {
        const a = group(sign, 0, 0.82 + i * 0.23, 0, i % 2 ? 0.23 : -0.27)
        const x = i % 2 ? 0.37 : -0.37
        box(a, x, 0, 0, 1.13, 0.21, 0.07, wood, 0.017)
        label(
          a,
          x,
          0,
          0.039,
          1.08,
          0.18,
          ['←  Map', 'Settings  →', '←  Score studio', 'Quick Portfolio  →'][i],
        )
        pick(a, 10 + i)
      }
    }
    const names = guide
      ? items.map((i) => i.name)
      : [
          'University',
          'Certification',
          'TechTatva',
          'Projects',
          'IBM SkillsBuild',
          'AI / ML',
        ]
    for (let i = 0; i < (guide ? 10 : items.length); i++) {
      const a =
        (i - ((guide ? 10 : items.length) - 1) / 2) * (guide ? 0.276 : 0.432)
      const g = group(p, Math.sin(a) * 2.82, 0, -Math.cos(a) * 2.82, -a)
      const w = guide ? 0.735 : 1.13
      box(g, 0, 1.23, 0, w, guide ? 2.12 : 2.46, 0.17, i % 2 ? oak : sea, 0.03)
      box(g, 0, 0.36, 0.2, w, 0.68, 0.48, wood, 0.028)
      label(
        g,
        0,
        1.72,
        0.092,
        w * 0.95,
        0.56,
        names[i],
        guide ? 'ENTER STATION' : 'GALLERY   /   ' + (i + 1),
      )
      if (guide) {
        pick(g, i)
        continue
      }
      const obj = group(g, 0, 0.719, 0.29)
      if (i % 3 === 0) bars(obj)
      else if (i % 3 === 1) archive(obj)
      else ball(obj, 0, 0.29, 0, 0.23, 0.28, 0.23, brass)
      obj.scale.setScalar(guide ? 0.62 : 0.78)
      pick(g, i, null, 2.57)
    }
    cyl(p, 0, 0.025, 0.3, 1.84, 0.05, brass, 1.88, 48)
    cyl(p, 0, 0.061, 0.3, 1.78, 0.044, sea, 1.81, 48)
    for (const i of [-1, 1]) plant(p, i * 2.29, 0, 1.68, 1.3)
  } else if (k === 'signal') {
    const d = desk(p, 0, 0.39, 3.47, 1.13, oak)
    const radio = group(d, -1.03, 0, -0.13)
    box(radio, 0, 0.27, 0, 0.93, 0.54, 0.47, metal, 0.042)
    label(radio, 0, 0.39, 0.24, 0.81, 0.17, 'VHF    •    16')
    for (let i = 0; i < 4; i++)
      cyl(radio, -0.31 + i * 0.21, 0.15, 0.265, 0.068, 0.09, brass).rotation.x =
        Math.PI / 2
    rod(radio, [-0.36, 0.49, 0], [-0.5, 1, 0], 0.012, metal)
    wire(
      radio,
      [
        [-0.23, 0.18, 0.2],
        [-0.52, 0.02, 0.4],
        [-0.56, 0.032, -0.14],
        [-0.42, 0.22, 0],
      ],
      0.014,
      metal,
    )
    pick(radio, 0, null, 1.61)
    volume(book(d, -0.35, 0, 0.25, 'Email', cream), 1)
    pick(computer(d, 0.49, -0.21, 'Contact terminal', 'SHIVAM VERMA'), 2)
    volume(book(d, 1.32, 0, 0.21, 'Directory', red), 3)
    const rail = group(p, 0, 1, -3.44)
    box(rail, 0, 0, 0, 5, 0.11, 0.22, wood)
    pick(rail, 4)
    const beacon = group(p, -1.27, 0, -2.08)
    cyl(beacon, 0, 0.62, 0, 0.38, 1.24, red, 0.55)
    for (let i = 0; i < 9; i++)
      cyl(beacon, 0, 1.34 + i * 0.077, 0, 0.41, 0.072, 0xffba3d, 0.363)
    cyl(beacon, 0, 2.12, 0, 0.11, 0.33, metal, 0.52)
    const lens = group(beacon, 0, 1.64, 0)
    lens.userData.dynamic = true
    box(
      lens,
      0,
      0,
      0.42,
      0.22,
      0.53,
      0.075,
      new T.MeshBasicMaterial({ color: 0xfff8d1 }),
    )
    const beam = K.mesh(
      lens,
      new T.ConeGeometry(0.45, 3, 18, 1, true),
      new T.MeshBasicMaterial({
        color: 0xffdb80,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      }),
      0,
      0,
      1.9,
    )
    beam.rotation.x = -Math.PI / 2
    animations.push((t) => (lens.rotation.y = t * 0.79))
    pick(beacon, 5)
  } else if (k === 'career') {
    const d = desk(p, -0.36, 0.29, 2.64, 1.23)
    const folder = book(d, 0, 0, 0.04, 'Shivam Verma', oak)
    folder.scale.setScalar(1.85)
    volume(folder, 0)
    lamp(d, -1.13, 0, -0.24)
    plaque(group(d, 0.86, 0, 0.41), 1, 'Quick Portfolio', 0.71)
    volume(book(d, 0.87, 0, -0.05, 'Contact'), 2)
    const gate = group(p, 1.79, 0, -1.73)
    for (let i of [-1, 1]) cyl(gate, i * 0.62, 0.56, 0, 0.041, 1.12, metal)
    box(gate, 0, 1.08, 0, 1.35, 0.09, 0.095, metal)
    label(gate, 0, 0.93, 0.059, 1.03, 0.29, 'Helipad   →')
    pick(gate, 3)
    for (let i = 0; i < 3; i++) chair(p, -2.51, -1.76 + i * 0.82, 1.48, red)
    plant(p, 2.41, 0, 0.44, 1.5)
  } else if (k === 'settings') {
    const d = desk(p, 0, 0, 3.14, 1.47, metal)
    pick(computer(d, -0.96, -0.31, 'Preferences', 'ISLAND OPERATIONS'), 0)
    const g = group(d, 0.53, 0.11, 0)
    cyl(g, 0, -0.05, 0, 0.77, 0.066, sea)
    const geo = new T.PlaneGeometry(1.5, 1.5, 70, 70).rotateX(-Math.PI / 2)
    const pts = geo.attributes.position
    for (let j = 0; j < pts.count; j++)
      pts.setY(j, base(pts.getX(j) * 135, pts.getZ(j) * 135) / 135)
    geo.computeVertexNormals()
    K.mesh(g, geo, 0x6c9537, 0, 0, 0)
    for (const s of sites)
      cyl(g, s.x / 135, s.y / 135 + 0.035, s.z / 135, 0.039, 0.07, cream)
    pick(g, 1)
    plaque(group(d, 0, -0.19, 0.749), 2, 'Field guide')
    for (const s of [-1, 1]) servers(s * 2.55, -1.24)
  } else if (k === 'model' || k === 'data') {
    if (k === 'model') {
      for (let i of [-1, 1]) {
        servers(i * 2.11, -0.86)
        servers(i * 2.99, -0.78)
        for (let j = 0; j < 4; j++)
          cyl(
            p,
            i * (1.79 + j * 0.21),
            3.08,
            0,
            0.069,
            8,
            j % 2 ? metal : red,
          ).rotation.x = Math.PI / 2
        box(
          p,
          i * 1.56,
          0.023,
          0,
          0.035,
          0.04,
          8,
          new T.MeshBasicMaterial({ color: 0xf89849 }),
        )
      }
    } else {
      for (const i of [-1, 1]) {
        plant(p, i * 2.29, 0, -0.76, 1.56)
        chair(p, 2.06 * i, 0.68, -i * 1.19)
      }
    }
    const d = desk(p, 0, 0.03, 3.58, 1.78, k === 'model' ? metal : wood)
    for (let i = 0; i < items.length; i++) {
      const n = items.length
      const g = group(d, ((i - (n - 1) / 2) * 3.39) / n, 0, 0.791)
      plaque(g, i, items[i].name, 3.28 / n)
    }
    instrument(K, d, k)
  }
}
