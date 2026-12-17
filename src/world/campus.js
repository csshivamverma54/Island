import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  sites,
  roads,
  base,
  ground,
  random,
  tau,
  sin,
  cos,
  PI,
  max,
  hypot,
} from '../geo'
export const V = T.Vector3
const ivory = 0xfff1d6,
  metal = 0x193139,
  wood = 0x995831,
  gold = 0xf89032,
  glass = 0x195465,
  glow = 0xffce78
export function kit(parent) {
  const cache = new Map()
  function mesh(g, c, x, y, z, p = parent) {
    if (c === undefined) throw new Error('missing material ' + [x, y, z])
    if (!cache.has(c))
      cache.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: c === glass ? 0.13 : 0.65,
          metalness: c === glass ? 0.48 : 0.08,
        }),
      )
    let m = new T.Mesh(g, cache.get(c))
    p.add(m)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    return m
  }
  const box = (x, y, z, w, h, d, c, p) =>
    mesh(new T.BoxGeometry(w, h, d), c, x, y, z, p)
  const cyl = (x, y, z, r, h, c, b = r, p) =>
    mesh(new T.CylinderGeometry(r, b, h, 36), c, x, y, z, p)
  function bar(a, b, r, c) {
    let d = b.clone().sub(a),
      m = cyl(...a.clone().lerp(b, 0.5), r, d.length(), c)
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize())
    return m
  }
  function bake() {
    let chunks = new Map()
    for (let m of [...parent.children]) {
      if (!m.isMesh || m.userData.dynamic) continue
      m.updateMatrix()
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry
      g.applyMatrix4(m.matrix)
      if (!chunks.has(m.material)) chunks.set(m.material, [])
      chunks.get(m.material).push(g)
      parent.remove(m)
    }
    for (let [mat, gs] of chunks) {
      let m = new T.Mesh(mergeGeometries(gs), mat)
      m.castShadow = m.receiveShadow = true
      parent.add(m)
    }
  }
  return { mesh, cyl, bar, box, bake, cache }
}
export function campus(scene, assets) {
  let sites3 = [],
    parts = [],
    lamps = [],
    beam
  for (let [i, s] of sites.entries()) {
    let p = new T.Group()
    p.position.set(s.x, s.y, s.z)
    scene.add(p)
    sites3.push(p)
    const { mesh, cyl, box, bake, cache } = kit(p),
      r = s.r
    let move = (m, dx) => {
      m.userData.dynamic = true
      parts.push({ m, x: m.position.x, dx, i })
    }
    cyl(0, -1.57, 0, r, 3.28, 0x6f6553, r * 0.95)
    cyl(0, 0.18, 0, r, 0.4, ivory)
    if (i === 7) {
      cyl(0, 9, 0, 1.65, 18, ivory, 3.1)
      for (let j of [5, 13])
        cyl(0, j, 0, 3.17 - j * 0.08, 2.6, 0xb74724, 3.38 - j * 0.08)
      for (let y of [17.8, 21.4]) cyl(0, y, 0, 2.95, 0.6, metal)
      cyl(0, 19.65, 0, 1.85, 3.1, glow)
      cyl(0, 22.6, 0, 0.24, 2, 0xa3321a, 3)
      cyl(0, 24, 0, 0.09, 2, metal)
      for (let j = 0; j < 12; j++)
        cyl(
          1.86 * sin((j * PI) / 6),
          19.55,
          1.86 * cos((j * PI) / 6),
          0.09,
          3.4,
          metal,
        )
      beam = new T.Group()
      p.add(beam)
      beam.position.y = 19.4
      let cone = new T.Mesh(
        new T.ConeGeometry(6, 85, 32, 1, true),
        new T.MeshBasicMaterial({
          color: glow,
          transparent: true,
          opacity: 0.12,
          depthWrite: false,
        }),
      )
      cone.rotation.x = -PI / 2
      cone.position.z = 42.5
      beam.add(cone)
    } else if (i === 9) {
      cyl(0, 0.44, 0, 8, 0.17, metal)
      mesh(new T.RingGeometry(6.3, 6.65, 72), ivory, 0, 0.54, 0).rotation.x =
        -PI / 2
      for (let x of [-2, 2]) box(x, 0.55, 0, 1, 0.03, 7, ivory)
      box(0, 0.55, 0, 4, 0.03, 1, ivory)
      for (let j = 0; j < 16; j++)
        cyl(8 * sin((j * PI) / 8), 0.6, 8 * cos((j * PI) / 8), 0.16, 0.3, glow)
    } else if (i === 8) {
      for (let j = 0; j < 13; j++) {
        let a = (j - 6) * 0.235
        box(
          4.4 * sin(a),
          4.4 * cos(a),
          -1,
          1.18,
          1.55,
          8,
          0x484539,
        ).rotation.z = -a
      }
      cyl(0, 0, 2.9, 4, 0.4, metal).rotation.x = PI / 2
      for (let k of [-1, 1]) {
        move(box(1.82 * k, 1.78, 3.22, 3.6, 3.65, 0.3, 0x556466), k * 3)
        box(3.98 * k, 1.5, 3.48, 0.17, 3, 0.19, glow)
      }
    } else {
      let floors = [3, 1, 2, 2, 2, 1, 6][i],
        w = r * 0.82
      for (let j = 0; j < floors; j++) {
        let y = j * 3.7 + 0.38,
          d = w * (i === 0 ? 1 - j * 0.12 : i === 6 ? 0.8 : 1),
          offset = i === 0 ? -j * 1.25 : 0
        cyl(offset, y + 1.8, 0, d, 3.6, glass)
        cyl(offset, y + 3.48, 0, d + 1.35, 0.52, ivory)
        cyl(offset, y + 3.13, 0, d + 0.64, 0.18, wood)
        cyl(offset, y + 0.18, 0, d + 0.35, 0.24, metal)
        for (let k = 0; k < 32; k++) {
          let a = (k * tau) / 32 + j * 0.07
          if (k === 0 && !j) continue
          box(
            offset + d * sin(a),
            y + 1.77,
            d * cos(a),
            i === 5 ? 0.38 : 0.13,
            3.4,
            i === 4 ? 0.65 : 0.33,
            k % 5 ? wood : ivory,
          ).rotation.y = a
          if (k % 4 === 1)
            box(
              offset + (d + 0.02) * sin(a),
              y + 2.8,
              (d + 0.02) * cos(a),
              0.65,
              0.11,
              0.1,
              glow,
            ).rotation.y = a
        }
      }
      for (let k of [-1, 1])
        move(box(k * 0.72, 1.87, w + 0.12, 1.42, 3, 0.23, metal), k * 1.45)
      let top = floors * 3.7 + 0.42
      if (i === 1) {
        for (let k of [-1, 1]) {
          let dome = mesh(
            new T.SphereGeometry(
              7.9,
              40,
              18,
              k === 1 ? PI / 2 : -PI / 2,
              PI,
              0,
              PI / 2,
            ),
            ivory,
            0,
            top,
            0,
          )
          move(dome, k * 3.6)
        }
        cyl(0, top, 0, 8.4, 0.5, metal)
        let scope = assets.telescope.clone()
        scope.position.set(-3, top + 3.65, 1.6)
        scope.scale.setScalar(1.48)
        p.add(scope)
      } else if (i === 6) {
        cyl(0, top + 1, 0, 3, 2, ivory)
        cyl(0, top + 5, 0, 0.12, 9, metal)
        for (let k of [-1, 1]) cyl(k * 1.2, top + 3, 0, 0.14, 5, gold)
        cyl(0, top + 9.5, 0, 0.21, 0.45, glow)
      } else {
        for (let j = -2; j <= 2; j++)
          for (let k = -1; k <= 1; k++)
            box(
              j * 1.65,
              top + 0.46,
              k * 2.25,
              1.56,
              0.13,
              2.12,
              0x244860,
            ).rotation.x = 0.24
        if (i === 2 || i === 4)
          for (let k of [-1, 1]) {
            cyl(5 * k, top + 1.1, 0, 0.1, 2.1, metal)
            mesh(
              new T.SphereGeometry(1.76, 24, 8, 0, tau, 0, 0.98),
              ivory,
              k * 5,
              top + 2,
              0,
            ).rotation.z = 2.3
          }
      }
    }
    if (i !== 9 && i !== 7) {
      let canvas = document.createElement('canvas')
      canvas.width = 768
      canvas.height = 96
      let ctx = canvas.getContext('2d')
      ctx.fillStyle = '#102a2e'
      ctx.fillRect(0, 0, 768, 96)
      ctx.fillStyle = '#f9edc8'
      ctx.font = 'bold 41px Arial'
      ctx.textAlign = 'center'
      if (s.product) {
        ctx.font = 'bold 34px Arial'
        ctx.fillText(s.name.toUpperCase(), 384, 39, 728)
        ctx.fillStyle = '#f6bf68'
        ctx.font = 'bold 32px Georgia'
        ctx.fillText(s.product, 384, 78, 720)
      } else ctx.fillText(s.name.toUpperCase(), 384, 62)
      let texture = new T.CanvasTexture(canvas)
      texture.colorSpace = T.SRGBColorSpace
      let sign = new T.Mesh(
        new T.PlaneGeometry(5.6, 0.7),
        new T.MeshBasicMaterial({ map: texture }),
      )
      sign.userData.dynamic = true
      sign.position.set(0, 3.56, i === 8 ? 3.78 : r * 0.82 + 0.83)
      p.add(sign)
    }
    if (i === 3 || i === 5 || i === 4) {
      let roof = i === 5 ? 4.6 : 8.4
      for (let k of [-1, 1])
        box(
          0,
          roof + 1,
          k * r * 0.49,
          2.04 * r,
          0.32,
          r * 1.08,
          i === 4 ? metal : wood,
        ).rotation.x = k * 0.24
      for (let k = -3; k <= 3; k++)
        box(k * r * 0.3, roof * 0.5, r * 0.87, 0.17, roof, 0.17, wood)
      p.scale.z = 0.76
    }
    if (i === 2) {
      p.scale.x = 1.19
      p.scale.z = 0.78
    }
    bake()
    lamps.push(cache)
  }
  let piers = new T.Group()
  scene.add(piers)
  let { box, cyl, bake, cache, bar } = kit(piers)
  lamps.push(cache)
  for (let [[a, b], [c, d]] of roads) {
    let l = hypot(a - c, b - d),
      n = Math.ceil(l / 0.62),
      angle = Math.atan2(c - a, d - b)
    for (let i = 0; i < n; i++) {
      let t = (i + 0.5) / n,
        x = a + (c - a) * t,
        z = b + (d - b) * t,
        y = ground(x, z)
      let slope =
        ground(x + ((c - a) / n) * 0.48, z + ((d - b) / n) * 0.48) -
        ground(x - ((c - a) / n) * 0.48, z - ((d - b) / n) * 0.48)
      let board = box(
        x,
        y - 0.11,
        z,
        3,
        0.24,
        hypot(l / n, slope) + 0.055,
        i % 3 ? 0xa57346 : 0xb27c4d,
      )
      board.rotation.order = 'YXZ'
      board.rotation.y = angle
      board.rotation.x = -Math.atan2(slope, l / n)
      let bridge = (x > -26 && x < -6 && z > 22 && z < 31) || (z > 57 && x < 7)
      if (bridge)
        for (let k of [-1, 1]) {
          let u = x + 1.48 * k * cos(angle),
            v = z - 1.48 * k * sin(angle)
          for (let h of [0.44, 0.83]) {
            let rail = box(
              u,
              y + h,
              v,
              0.068,
              0.069,
              hypot(l / n, slope) + 0.025,
              h > 0.6 ? wood : metal,
            )
            rail.rotation.copy(board.rotation)
          }
        }
      if (i % (bridge ? 5 : 19) === 0)
        for (let k of [-1, 1]) {
          let u = x + 1.48 * k * cos(angle),
            v = z - 1.48 * k * sin(angle)
          cyl(u, y - 2.6, v, 0.091, 6.6, metal)
          cyl(u, y + 0.78, v, 0.103, 0.2, glow)
        }
    }
  }
  let boardTex = document.createElement('canvas')
  boardTex.width = 512
  boardTex.height = 96
  let ctx = boardTex.getContext('2d'),
    rng = random(134)
  ctx.fillStyle = '#eddfcf'
  ctx.fillRect(0, 0, 512, 96)
  for (let i = 0; i < 850; i++) {
    let x = rng() * 512,
      y = rng() * 96
    ctx.strokeStyle = 'rgba(72,46,24,' + rng() * 0.23 + ')'
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + 100, y + 4 * sin(i), x + 250, y)
    ctx.stroke()
  }
  ctx.fillStyle = '#473b34'
  ctx.fillRect(0, 0, 512, 3)
  for (let x of [18, 494])
    for (let y of [18, 77]) {
      ctx.beginPath()
      ctx.arc(x, y, 2.5, 0, tau)
      ctx.fill()
    }
  let tex = new T.CanvasTexture(boardTex)
  tex.colorSpace = T.SRGBColorSpace
  for (let color of [0xa57346, 0xb27c4d]) cache.get(color).map = tex
  bake()
  return {
    sites3,
    update(index, amount, night, t) {
      for (let { i, m, x, dx } of parts)
        m.position.x = x + dx * (i === index ? amount : 0)
      beam.visible = night || index === 7
      beam.rotation.y = t * 0.83
      for (let [i, c] of lamps.entries())
        for (let [color, m] of c) {
          m.emissive.setHex(
            color === glow
              ? glow
              : color === glass && night
                ? 0xf49a51
                : 0xffbe60,
          )
          m.emissiveIntensity =
            (i === index ? 0.29 : 0) +
            (night ? (color === glow ? 3 : color === glass ? 0.48 : 0) : 0)
        }
    },
  }
}
