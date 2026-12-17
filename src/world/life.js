import * as T from 'three'
import { foliage } from './foliage'
import {
  sites,
  base,
  random,
  pathDist,
  river,
  hypot,
  sin,
  cos,
  abs,
  PI,
  tau,
} from '../geo'
export function life(scene, A, U) {
  const rng = random(335),
    pick = (a) => a[Math.floor(rng() * a.length)],
    palms = [],
    trees = [],
    stones = [],
    herbs = [],
    groups = [],
    dummy = new T.Object3D()
  for (let i = 0; i < 13500; i++) {
    let x = rng() * 202 - 101,
      z = rng() * 166 - 83,
      h = base(x, z)
    if (
      h < -0.42 ||
      sites.some((s) => hypot(x - s.x, z - s.z) < s.r + 0.75) ||
      pathDist(x, z) < 2
    )
      continue
    let slope = hypot(h - base(x + 1, z), h - base(x, z + 1)),
      s = 0.64 + rng() * 0.83
    if (slope > 1.45 || h < 0.57 || (abs(river(z) - x) < 5 && z > 0)) {
      if (rng() < 0.22 && !(abs(river(z) - x) < 3.7 && z > 0))
        stones.push([
          x,
          h - 0.25,
          z,
          s * (slope > 0.9 ? 1.05 : 0.72),
          pick([0x9a917e, 0x71695c, 0x544e43]),
        ])
      continue
    }
    if (h < 3.1 && rng() < 0.56) continue
    if ((h < 6 || rng() < 0.16) && palms.length < 340)
      palms.push([x, h - 0.15, z, s, pick([0xffffff, 0xd4e597, 0xf6d581])])
    else if (h > 2.5 && rng() < 0.26)
      trees.push([
        x,
        h - 0.15,
        z,
        s,
        pick([0x355c20, 0x506d1c, 0x224528, 0x597824, 0x2f5420]),
      ])
    else herbs.push([x, h, z, s, pick([0x83aa31, 0x426d27, 0x619535])])
  }
  function instances(g, m, list, scale, wind = false, lod = 0) {
    if (wind) {
      m.side = T.DoubleSide
      m.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, U)
        shader.vertexShader =
          'uniform float wind,t;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
 transformed.x+=wind*.021*max(0.,position.y)*sin(t*1.54+instanceMatrix[3].x*.44+position.z*.38);`,
          )
      }
    }
    let batch = new T.InstancedMesh(g, m, list.length)
    list.forEach(([x, y, z, s, color], i) => {
      dummy.position.set(x, y, z)
      dummy.rotation.y = x * 63
      scale(dummy, s, i)
      dummy.updateMatrix()
      batch.setMatrixAt(i, dummy.matrix)
      batch.setColorAt(i, new T.Color(color))
    })
    batch.castShadow = batch.receiveShadow = true
    scene.add(batch)
    groups.push([batch, list.length, lod])
  }
  for (let j of [0, 1])
    A['palm' + j].traverse((o) => {
      if (o.isMesh)
        instances(
          o.geometry,
          o.material,
          palms,
          (d, s) => d.scale.setScalar(s * 0.84),
          true,
          j ? 1 : 2,
        )
    })
  let rock = new T.IcosahedronGeometry(1, 1)
  for (let p = rock.attributes.position, i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = 1 + 0.19 * sin(x * 8 + z * 15 + y * 3)
    p.setXYZ(i, x * k, y * k, z * k)
  }
  rock.computeVertexNormals()
  instances(rock, new T.MeshStandardMaterial(), stones, (d, s) =>
    d.scale.set(s * 1.14, s * 1.25, s),
  )
  instances(
    new T.CylinderGeometry(0.12, 0.32, 4, 6),
    new T.MeshStandardMaterial({ color: 0xaf7346 }),
    trees,
    (d, s) => {
      d.position.y += 1.85 * s
      d.scale.setScalar(s)
    },
  )
  let canopy = new T.IcosahedronGeometry(1, 1),
    p = canopy.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = 1 + 0.16 * sin(x * 22 + y * 8 + z * 19)
    p.setXYZ(i, x * k, y * k, z * k)
  }
  let leaves = document.createElement('canvas')
  leaves.width = leaves.height = 256
  let brush = leaves.getContext('2d')
  brush.fillStyle = '#829e69'
  brush.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 1200; i++) {
    let u = rng() * 256,
      v = rng() * 256,
      l = 48 + rng() * 47
    brush.fillStyle = 'hsl(73 32% ' + l + '%)'
    brush.beginPath()
    brush.ellipse(u, v, 5 + rng() * 8, 2 + rng() * 3, rng() * PI, 0, tau)
    brush.fill()
  }
  let tex = new T.CanvasTexture(leaves)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(3, 1.6)
  for (let j = 0; j < 3; j++)
    instances(
      canopy,
      new T.MeshStandardMaterial({ roughness: 1, map: tex }),
      trees,
      (d, s, i) => {
        d.position.y += s * (3.1 + j * 0.85)
        d.position.x += sin(i + j * 2) * s
        d.position.z += cos(i + j * 2) * s
        d.scale.set(s * 1.65, s * 1.54, s * 1.55)
      },
      true,
    )
  let sprays = []
  for (let j = 0; j < 40; j++) {
    let a = j * 2.4,
      u = cos(a),
      v = sin(a),
      h = rng() * 2.3 - 1,
      r = Math.sqrt(Math.max(0.02, 1 - h * h))
    let x = u * r,
      z = v * r
    sprays.push(
      x * 0.42,
      h * 0.51,
      z * 0.42,
      x * 0.78 + v * 0.19,
      h + 0.15,
      z * 0.78 - u * 0.19,
      x * 1.33,
      h - 0.08,
      z * 1.33,
      x * 0.42,
      h * 0.51,
      z * 0.42,
      x * 1.33,
      h - 0.08,
      z * 1.33,
      x * 0.78 - v * 0.19,
      h + 0.15,
      z * 0.78 + u * 0.19,
    )
  }
  let crown = new T.BufferGeometry()
  crown.setAttribute('position', new T.Float32BufferAttribute(sprays, 3))
  crown.computeVertexNormals()
  instances(
    crown,
    new T.MeshStandardMaterial(),
    trees,
    (d, s) => {
      d.position.y += s * 4.1
      d.scale.set(2.64 * s, 2.75 * s, 2.64 * s)
    },
    true,
    3,
  )
  let blades = []
  for (let i = 0; i < 12; i++) {
    let a = i * 2.4,
      x = cos(a),
      z = sin(a),
      h = rng() * 0.86 + 0.21
    blades.push(
      0,
      0,
      0,
      x * 0.3 - z * 0.12,
      h * 0.84,
      z * 0.3 + x * 0.12,
      x * 0.67,
      h,
      z * 0.67,
      0,
      0,
      0,
      x * 0.67,
      h,
      z * 0.67,
      x * 0.3 + z * 0.12,
      h * 0.84,
      z * 0.3 - x * 0.12,
    )
  }
  let grass = new T.BufferGeometry()
  grass.setAttribute('position', new T.Float32BufferAttribute(blades, 3))
  grass.computeVertexNormals()
  instances(
    grass,
    new T.MeshStandardMaterial(),
    herbs,
    (d, s) => d.scale.setScalar(s),
    true,
    3,
  )
  foliage(instances, trees, herbs)
  let boats = [
    [-55, 81, 1.17],
    [36, 81, 0.8],
    [61, 72, 1.3],
    [107, -32, 0.85],
    [-112, -12, 1],
    [11, 86, 0.63],
  ].map(([x, z, s]) => {
    let o = A.sloop.clone()
    o.position.set(x, 0, z)
    o.rotation.y = rng() * 6
    o.scale.setScalar(s)
    scene.add(o)
    return o
  })
  let birds = new T.InstancedMesh(
    new T.ConeGeometry(0.19, 2.2, 4).rotateZ(PI / 2),
    new T.MeshBasicMaterial({ color: 0x233039 }),
    28,
  )
  birds.frustumCulled = false
  scene.add(birds)
  function particles(n, size) {
    let g = new T.BufferGeometry()
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array(n * 3), 3),
    )
    let m = new T.Points(
      g,
      new T.PointsMaterial({
        size,
        color: 0xeeffff,
        transparent: true,
        opacity: 0.43,
        depthWrite: false,
      }),
    )
    m.frustumCulled = false
    scene.add(m)
    return m
  }
  let spray = particles(440, 0.32),
    rain = particles(4200, 0.07)
  return (cam, t, q, wet) => {
    let far = cam.position.length() > 113 || q === 0
    for (let [m, n, lod] of groups) {
      m.visible =
        lod === 1 ? far : lod === 2 ? !far : lod === 3 ? !far || q === 3 : true
      m.count = Math.floor(n * [0.53, 0.76, 0.9, 1][q])
    }
    boats.forEach((o, i) => {
      o.position.y = sin(t + i) * 0.12
      o.rotation.z = 0.04 * cos(t + i)
    })
    for (let i = 0; i < 28; i++) {
      let j = i >> 1,
        k = i % 2 ? 1 : -1,
        a = t * 0.126 + j * 0.43
      dummy.position.set(
        48 * sin(a) + k * 0.94,
        34 + 6 * sin(j * 312) + 1.5 * sin(t + j),
        30 * cos(a) + j * 3,
      )
      dummy.rotation.set(0, 0, k * 0.52 * sin(5 * t + j))
      dummy.scale.setScalar(0.87)
      dummy.updateMatrix()
      birds.setMatrixAt(i, dummy.matrix)
    }
    birds.instanceMatrix.needsUpdate = true
    for (let m of [spray, rain]) {
      if (m === rain && !(rain.visible = wet)) continue
      let a = m.geometry.attributes.position
      for (let i = 0; i < a.count; i++) {
        let f = (t * 0.72 + i * 0.671) % 1
        if (m === rain)
          a.setXYZ(
            i,
            cam.position.x + sin(i * 43) * 32 + f * 2,
            cam.position.y + 21 - f * 46,
            cam.position.z + cos(i * 7.42) * 31,
          )
        else
          a.setXYZ(
            i,
            -15 + sin(i * 8) * 3.6,
            3.5 + sin(PI * f) * (2 + sin(i)),
            11 + f * 4 + cos(i),
          )
      }
      a.needsUpdate = true
    }
  }
}
