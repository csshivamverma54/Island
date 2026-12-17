import * as T from 'three'
import { sin, cos, random, tau } from '../geo'
// A cutout twig atlas breaks the canopy silhouette. Fronds are oriented in local space
// so every instance can move independently without billboard rotation.
export function foliage(instances, trees, herbs) {
  let rng = random(134),
    c = document.createElement('canvas')
  c.width = c.height = 256
  let g = c.getContext('2d')
  function branch(x, y, a, length, order) {
    let u = x + sin(a) * length,
      v = y - cos(a) * length
    g.lineWidth = order + 1
    g.strokeStyle = '#756134'
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.stroke()
    if (order > 0) {
      for (let j = 0; j < 6; j++) {
        let t = 0.27 + j * 0.14
        branch(
          x + (u - x) * t,
          y + (v - y) * t,
          a + (j % 2 ? 1 : -1) * (0.5 + rng() * 0.66),
          length * (0.35 + rng() * 0.29),
          order - 1,
        )
      }
    } else
      for (let j = 0; j < 9; j++) {
        let t = j / 8,
          l = 6 + 11 * rng(),
          b = a + (j % 2 ? -1 : 1) * 0.84
        g.fillStyle =
          'hsl(' + (58 + rng() * 32) + ' 48% ' + (46 + rng() * 49) + '%)'
        g.beginPath()
        g.ellipse(
          x + (u - x) * t + l * sin(b) * 0.62,
          y + (v - y) * t - l * cos(b) * 0.62,
          l,
          l * 0.4,
          b - 1.57,
          0,
          tau,
        )
        g.fill()
      }
  }
  for (let j = -1; j <= 1; j++) branch(128, 245, j * 0.54, 127, 2)
  let leaves = new T.CanvasTexture(c)
  leaves.magFilter = T.LinearFilter
  let pos = [],
    uv = []
  function plane(x, y, z, a, w, h, lean) {
    let u = cos(a) * w,
      v = -sin(a) * w,
      dx = sin(a) * lean,
      dz = cos(a) * lean
    let p = [x - u, y, z - v],
      q = [x + u, y, z + v],
      s = [x + u + dx, y + h, z + v + dz],
      r = [x - u + dx, y + h, z - v + dz]
    pos.push(...p, ...q, ...s, ...s, ...r, ...p)
    uv.push(0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 0)
  }
  function emit(list, factor, lod) {
    let geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.computeVertexNormals()
    let m = new T.MeshStandardMaterial({
      color: 0xe9ffa6,
      map: leaves,
      alphaTest: 0.43,
      roughness: 0.9,
      emissive: 0x081500,
    })
    instances(geo, m, list, (d, s) => d.scale.setScalar(s * factor), true, lod)
    pos = []
    uv = []
  }
  for (let j = 0; j < 23; j++) {
    let a = j * 2.4
    let y = 2.6 + (j % 4) * 0.72,
      r = j % 4 === 3 ? 0.52 : 1.54
    plane(
      r * sin(a),
      y,
      r * cos(a),
      a + 0.32 * rng(),
      1.19,
      1.5 + rng() * 0.96,
      1.3,
    )
  }
  emit(trees, 1, 3)
  for (let j = 0; j < 6; j++)
    plane(0, 0, 0, j * 2.4, 0.51, 0.44 + rng() * 0.53, 0.56)
  emit(
    herbs.filter((_, i) => i % 3 === 0),
    1.17,
    3,
  )
}
