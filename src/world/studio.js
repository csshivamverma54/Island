import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { random } from '../geo'
export const V = T.Vector3
export function studio(scene, low) {
  const rng = random(12),
    materials = new Map(),
    geometries = new Map(),
    objects = [],
    animations = []
  const wood = 0xc07c46,
    oak = 0x814422,
    metal = 0x193139,
    cream = 0xffefd3,
    brass = 0xe6aa52,
    red = 0xbf492b,
    sea = 0x16636a,
    paper = 0xfff7e2
  function texture(w, h, paint) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    paint(canvas.getContext('2d'), w, h)
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }
  const grain = texture(512, 256, (c) => {
    c.fillStyle = '#ffe7cd'
    c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 1650; i++) {
      const x = rng() * 640 - 120,
        y = rng() * 256
      c.strokeStyle = 'rgba(86,33,12,' + rng() * 0.32 + ')'
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(
        x + 80,
        y + Math.sin(y * 0.14) * 5,
        x + 90 + rng() * 210,
        y + 1,
      )
      c.stroke()
    }
  })
  function material(color) {
    if (color.isMaterial) return color
    if (!materials.has(color)) {
      const timber = color === wood || color === oak
      const mat = new T.MeshStandardMaterial({
        color,
        roughness: timber ? 0.52 : color === brass ? 0.32 : 0.72,
        metalness: color === brass ? 0.64 : color === metal ? 0.32 : 0,
      })
      if (timber) {
        mat.map = grain
        mat.bumpMap = grain
        mat.bumpScale = 0.011
      }
      materials.set(color, mat)
    }
    return materials.get(color)
  }
  function group(parent, x = 0, y = 0, z = 0, angle = 0) {
    const g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    g.rotation.y = angle
    return g
  }
  function mesh(p, geometry, color, x, y, z) {
    const o = new T.Mesh(geometry, material(color))
    p.add(o)
    o.position.set(x, y, z)
    o.castShadow = o.receiveShadow = true
    return o
  }
  function cached(id, build) {
    if (!geometries.has(id)) geometries.set(id, build())
    return geometries.get(id)
  }
  function box(p, x, y, z, w, h, d, color, r = 0) {
    return mesh(
      p,
      cached([w, h, d, r].join(), () =>
        r
          ? new RoundedBoxGeometry(w, h, d, low ? 1 : 2, r)
          : new T.BoxGeometry(w, h, d),
      ),
      color,
      x,
      y,
      z,
    )
  }
  function cyl(p, x, y, z, r, h, color, b = r, n = 24) {
    return mesh(
      p,
      cached(
        'c' + [r, h, b, n].join(),
        () => new T.CylinderGeometry(r, b, h, n),
      ),
      color,
      x,
      y,
      z,
    )
  }
  function ball(p, x, y, z, w, h, d, color) {
    const o = mesh(
      p,
      cached('ball', () => new T.SphereGeometry(1, 16, 10)),
      color,
      x,
      y,
      z,
    )
    o.scale.set(w, h, d)
    return o
  }
  function rod(p, a, b, r, color) {
    const v = new V(...a),
      u = new V(...b),
      o = cyl(p, ...v.clone().lerp(u, 0.5), r, v.distanceTo(u), color, r, 10)
    o.quaternion.setFromUnitVectors(new V(0, 1, 0), u.sub(v).normalize())
    return o
  }
  function wire(p, points, r, color) {
    return mesh(
      p,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((a) => new V(...a))),
        22,
        r,
        6,
      ),
      color,
      0,
      0,
      0,
    )
  }
  function label(
    p,
    x,
    y,
    z,
    w,
    h,
    title,
    sub = '',
    bg = '#173238',
    fg = '#ffe1a4',
  ) {
    const tex = texture(
      768,
      Math.max(64, Math.round((768 * h) / w)),
      (c, W, H) => {
        c.fillStyle = bg
        c.fillRect(0, 0, W, H)
        c.lineWidth = 3
        c.strokeStyle = fg
        c.strokeRect(10, 10, W - 20, H - 20)
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillStyle = fg
        c.font = 'bold ' + Math.min(96, H * 0.47) + 'px Georgia'
        c.fillText(title, W * 0.5, H * (sub ? 0.39 : 0.52), W - 62)
        if (sub) {
          c.font = 'bold ' + Math.min(47, H * 0.19) + 'px monospace'
          c.fillText(sub, W * 0.5, H * 0.72, W - 70)
        }
      },
    )
    const o = mesh(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex, toneMapped: false }),
      x,
      y,
      z,
    )
    o.castShadow = false
    return o
  }
  function pick(o, index, move, dist) {
    o.userData.index = index
    objects.push({ o, index, move, dist })
    return o
  }
  function plant(p, x, y, z, s) {
    const g = group(p, x, y, z)
    g.scale.setScalar(s)
    cyl(g, 0, 0.24, 0, 0.31, 0.48, red, 0.21)
    cyl(g, 0, 0.45, 0, 0.33, 0.085, oak)
    cyl(g, 0, 0.49, 0, 0.3, 0.018, 0x382518)
    const leaf = cached('leaf', () => {
      const geo = new T.PlaneGeometry(1, 1, 4, 9),
        v = geo.attributes.position
      for (let i = 0; i < v.count; i++) {
        let a = v.getY(i) + 0.5,
          u = v.getX(i)
        v.setXYZ(
          i,
          u * 0.44 * Math.sin(a * Math.PI) ** 0.64,
          Math.sin(a * 2) * 0.87 - 0.08 * Math.abs(u),
          a * a * 0.68,
        )
      }
      geo.computeVertexNormals()
      return geo
    })
    for (let i = 0; i < 19; i++) {
      const m = mesh(
        g,
        leaf,
        [0x24622a, 0x72a436, 0x3b842e, 0x95b540][i % 4],
        0,
        0.45,
        0,
      )
      m.material.side = T.DoubleSide
      m.rotation.set((i % 5) * 0.29 - 0.46, i * 2.4, 0, 'YXZ')
      m.scale.setScalar(0.69 + rng() * 0.54)
    }
    return g
  }
  function desk(p, x, z, w = 2.65, d = 1.1, color = wood, y = 0.82) {
    const g = group(p, x, y, z)
    box(g, 0, -0.055, 0, w, 0.11, d, color, 0.025)
    box(g, 0, -0.14, 0, w - 0.13, 0.09, d - 0.14, oak)
    for (let a of [-1, 1]) {
      for (let b of [-1, 1])
        rod(
          g,
          [a * (w * 0.5 - 0.17), -0.12, b * (d * 0.5 - 0.16)],
          [a * (w * 0.5 - 0.09), -y, b * (d * 0.5 - 0.08)],
          0.046,
          metal,
        )
      box(g, a * (w * 0.5 - 0.12), -0.55, 0, 0.07, 0.05, d - 0.21, metal)
    }
    return g
  }
  function chair(p, x, z, a, color = sea) {
    const g = group(p, x, 0, z, a)
    cyl(g, 0, 0.25, 0, 0.046, 0.41, metal)
    for (let i = 0; i < 5; i++) {
      let u = 0.33 * Math.cos(i * 1.257),
        v = 0.33 * Math.sin(i * 1.257)
      rod(g, [0, 0.17, 0], [u, 0.08, v], 0.024, metal)
      ball(g, u, 0.054, v, 0.05, 0.055, 0.05, metal)
    }
    box(g, 0, 0.48, 0, 0.65, 0.15, 0.62, color, 0.072)
    box(g, 0, 0.89, -0.29, 0.63, 0.74, 0.14, color, 0.065).rotation.x = -0.15
    box(g, 0, 1.27, -0.35, 0.51, 0.19, 0.16, color, 0.07)
    for (let i of [-1, 1]) {
      box(g, i * 0.31, 0.7, 0.03, 0.082, 0.07, 0.42, oak, 0.034)
      rod(g, [i * 0.26, 0.45, 0], [i * 0.31, 0.68, 0], 0.025, brass)
    }
    return g
  }
  function computer(p, x, z, title, sub) {
    const g = group(p, x, 0, z)
    box(g, 0, 0.025, 0, 0.32, 0.05, 0.23, metal, 0.02)
    box(g, 0, 0.24, -0.04, 0.066, 0.42, 0.07, metal)
    box(g, 0, 0.437, 0, 0.96, 0.58, 0.074, metal, 0.034)
    label(g, 0, 0.44, 0.039, 0.9, 0.51, title, sub, '#103844', '#a7f7dd')
    box(g, 0, 0.023, 0.35, 0.53, 0.038, 0.19, metal, 0.015)
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 4; j++)
        box(
          g,
          (i - 6) * 0.039,
          0.05,
          0.29 + j * 0.038,
          0.034,
          0.021,
          0.032,
          j === 0 ? 0x54696c : cream,
        )
    ball(g, 0.38, 0.03, 0.36, 0.054, 0.038, 0.082, cream)
    wire(
      g,
      [
        [0.38, 0.034, 0.32],
        [0.36, 0.014, 0.18],
        [0.22, 0.014, 0.14],
        [0.03, 0.026, 0.03],
      ],
      0.005,
      metal,
    )
    return g
  }
  function book(p, x, y, z, text, color = sea) {
    const g = group(p, x, y, z, -0.14)
    box(g, 0, 0.035, 0, 0.41, 0.06, 0.52, paper, 0.009)
    box(g, 0, 0.006, 0, 0.43, 0.012, 0.54, color, 0.005)
    const lid = group(g, -0.215, 0.071, 0)
    lid.userData.dynamic = true
    box(lid, 0.215, 0, 0, 0.43, 0.016, 0.54, color, 0.006)
    label(
      lid,
      0.215,
      0.009,
      0,
      0.36,
      0.24,
      text,
      'SHIVAM VERMA',
      '#f5e0b4',
      '#382d1b',
    ).rotation.x = -Math.PI / 2
    for (let j = 0; j < 8; j++)
      box(g, 0, 0.066, -0.18 + j * 0.04, 0.28, 0.001, 0.003, 0x625952)
    g.userData.open = (f) => (lid.rotation.z = f * 2.68)
    return g
  }
  function shelf(p, x, z, angle = 0, w = 1.45) {
    const g = group(p, x, 0, z, angle)
    box(g, 0, 1.53, -0.2, w, 3.06, 0.06, oak)
    for (let s of [-1, 1]) box(g, s * w * 0.5, 1.53, 0, 0.07, 3.06, 0.49, wood)
    for (let j = 0; j <= 6; j++) {
      box(g, 0, 0.09 + j * 0.49, 0, w, 0.06, 0.48, wood)
      if (j === 6) break
      for (let i = 0; i < Math.floor(w / 0.09) - 1; i++) {
        const h = 0.26 + 0.16 * rng(),
          u = -w * 0.5 + 0.087 + i * 0.09
        box(
          g,
          u,
          0.12 + j * 0.49 + h / 2,
          0.035,
          0.083,
          h,
          0.31,
          [sea, red, cream, metal, oak, 0x948341][Math.floor(rng() * 6)],
        )
        for (let a of [0.05, 0.09])
          box(g, u, 0.12 + j * 0.49 + a, 0.193, 0.074, 0.009, 0.006, brass)
      }
    }
    return g
  }
  function lamp(p, x, y, z) {
    const g = group(p, x, y, z)
    cyl(g, 0, 0.022, 0, 0.113, 0.044, metal)
    rod(g, [0, 0, 0], [-0.091, 0.46, 0], 0.016, brass)
    rod(g, [-0.091, 0.46, 0], [0.18, 0.62, 0], 0.014, brass)
    cyl(g, 0.18, 0.554, 0, 0.066, 0.16, sea, 0.155)
    const bulb = ball(g, 0.18, 0.465, 0, 0.114, 0.041, 0.114, 0xffe8aa)
    bulb.material.emissive.setHex(0xffb550)
    const lamp = new T.PointLight(0xffb458, 1.1, 1.6)
    lamp.position.set(0.18, 0.39, 0.05)
    g.add(lamp)
    return g
  }
  // Batch opaque static decorations by material within each independent pick target.
  function bake(p) {
    p.updateWorldMatrix(true, true)
    const inv = p.matrixWorld.clone().invert(),
      batches = new Map()
    function scan(g) {
      for (const m of [...g.children]) {
        if (m.userData.dynamic || m.userData.index != null) {
          if (!m.userData.dynamic) bake(m)
          continue
        }
        if (!m.isMesh) {
          scan(m)
          continue
        }
        if (
          m.material.transparent ||
          m.material.isMeshBasicMaterial ||
          m.children.length
        )
          continue
        const geo = (
          m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
        ).applyMatrix4(inv.clone().multiply(m.matrixWorld))
        if (!batches.has(m.material)) batches.set(m.material, [])
        batches.get(m.material).push(geo)
        m.removeFromParent()
      }
    }
    scan(p)
    for (const [mat, list] of batches)
      mesh(p, mergeGeometries(list), mat, 0, 0, 0)
  }
  return {
    scene,
    wood,
    oak,
    metal,
    cream,
    brass,
    red,
    sea,
    paper,
    group,
    box,
    cyl,
    ball,
    rod,
    wire,
    mesh,
    plant,
    desk,
    chair,
    shelf,
    lamp,
    computer,
    book,
    label,
    pick,
    texture,
    bake,
    objects,
    animations,
  }
}
