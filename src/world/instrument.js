import * as T from 'three'
import { V } from './studio'

// Fixed pools avoid allocating geometry / materials while a slider is dragged.
export function instrument(K, d, k) {
  const { group, box, animations } = K
  const g = group(d, 0, 0.1, -0.16)
  g.userData.dynamic = true
  box(g, 0, -0.04, 0, 2.76, 0.08, 1.21, 0x18343b, 0.032)
  const palette = [0x74eacc, 0xffad5b, 0x78b3ff, 0xef82ba, 0xffffff].map(
    (v) => new T.Color(v),
  )
  const m = new T.MeshBasicMaterial()
  const dots = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), m, 135)
  const bars = new T.InstancedMesh(new T.BoxGeometry(), m, 320)
  for (const b of [dots, bars]) {
    b.frustumCulled = false
    g.add(b)
  }
  const o = new T.Object3D()
  function emit(b, c) {
    o.updateMatrix()
    b.setMatrixAt(b.count, o.matrix)
    b.setColorAt(b.count++, palette[c])
  }
  function dot(x, y, z, c = 0, r = 0.031) {
    o.position.set(x, y, z)
    o.scale.setScalar(r)
    emit(dots, c)
  }
  const axis = new V(0, 1, 0)
  function line(a, b, c = 0, r = 0.012) {
    const u = new V(...a),
      v = new V(...b)
    o.position.lerpVectors(u, v, 0.5)
    o.scale.set(r, u.distanceTo(v), r)
    o.quaternion.setFromUnitVectors(axis, v.sub(u).normalize())
    emit(bars, c)
  }
  let series,
    start = 0,
    last = 0
  const marker = K.ball(
    g,
    0,
    0,
    0,
    0.065,
    0.065,
    0.065,
    new T.MeshBasicMaterial({ color: 0xff9a43 }),
  )
  animations.push((t, id, reduced) => {
    if (series) {
      const x =
        series[
          Math.min(
            series.length - 1,
            reduced
              ? series.length - 1
              : Math.max(0, Math.floor((t - start) * 5)),
          )
        ]
      marker.position.set(x * 0.49, 0.21 + x * x * 0.29, 0)
    }
    last = t
  })
  K.simulate = (data) => {
    bars.count = dots.count = 0
    const { id, value: v } = data
    series = data.path
    start = last
    marker.visible = !!series
    g.rotation.y = id === 6 ? (v * Math.PI) / 180 : 0
    if (data.network) {
      const [h, y] = data.network
      dot(-1, 0.72, 0, 2, 0.125)
      dot(1, 0.72, 0, 1, 0.1 + 0.12 * y)
      h.forEach((a, i) => {
        const p = [0, 0.27 + i * 0.46, (1 - i) * 0.3]
        dot(...p, i, 0.085 + Math.abs(a) * 0.03)
        line([-1, 0.72, 0], p, i, 0.024)
        line(p, [1, 0.72, 0], i, 0.024)
      })
    } else if (data.bars) {
      const peak = id === 8 ? 80 : 2100
      data.bars.forEach(([, n], i) => {
        const x = (i - (data.bars.length - 1) / 2) * (id === 8 ? 0.72 : 0.39)
        line([x, 0, 0], [x, 0.09 + (1.33 * n) / peak, 0], i % 3, 0.26)
      })
    } else if (data.clusters) {
      for (const [x, y, c] of data.clusters)
        dot((x - 330) / 240, 1.46 - y / 235, Math.sin(x) * 0.26, c)
      for (const [x, y] of data.centers)
        dot((x - 330) / 240, 1.46 - y / 235, 0.34, 4, 0.058)
    } else if (data.classes) {
      for (const [x, y, c] of data.classes) dot(x, 0.74 + y * 0.65, 0, +c)
      line(
        [-1, 0.74 + (v + 1) * 0.65, 0.04],
        [1, 0.74 + (v - 1) * 0.65, 0.04],
        4,
      )
    } else if (data.path) {
      const p = (x, z) => [x * 0.49, 0.17 + (x * x + z * z) * 0.29, z * 0.39]
      for (let j = -6; j <= 6; j++)
        for (let i = -6; i < 6; i++) {
          line(p(i / 3, j / 5), p((i + 1) / 3, j / 5), 0)
          line(p(j / 3, i / 5), p(j / 3, (i + 1) / 5), 2)
        }
    } else if (data.curves) {
      data.curves.forEach((values, j) => {
        const p = (i) => [
          (i - 20) * 0.06,
          0.46 + values[i] * 0.27,
          j * 0.16 - 0.26,
        ]
        for (let i = 0; i < 40; i++) line(p(i), p(i + 1), j, 0.019)
        dot(...p(Math.round((v + 4) * 5)), j, 0.055)
      })
    } else {
      function pt(i, j, actual = false) {
        const n =
          39 +
          j * 6 +
          i * (actual ? 4 : id === 6 ? 4 : v) +
          (actual ? 3 * Math.sin((i + 6 * j) * 21) : 0)
        return [(i - 2.5) * 0.37, 0.13 + (n - 35) * 0.017, (j - 2.5) * 0.19]
      }
      if (data.sample) {
        const [hours, marks, papers] = data.sample
        const pred = 15 + 0.6 * marks + v * hours + 0.8 * papers
        const x = (hours - 2.5) * 0.25,
          z = (marks - 65) * 0.009
        const y = 0.18 + pred * 0.012
        dot(x, y, z, 4, 0.084)
        line([x, 0, z], [x, y, z], 4, 0.024)
      }
      for (let i = 0; i < 6; i++) {
        line(pt(i, 0), pt(i, 5), 0)
        line(pt(0, i), pt(5, i), 0)
        for (let j = 0; j < 6; j++) {
          dot(...pt(i, j, true), 1)
          line(pt(i, j), pt(i, j, true), 1, 0.008)
        }
      }
    }
    for (const b of [dots, bars]) {
      b.instanceMatrix.needsUpdate = true
      if (b.instanceColor) b.instanceColor.needsUpdate = true
    }
  }
  K.simulate(
    k === 'model'
      ? { id: 0, network: [[1, 0, 0], 0.731] }
      : {
          id: 8,
          bars: [
            ['Film', 48],
            ['Series', 32],
          ],
        },
  )
}
