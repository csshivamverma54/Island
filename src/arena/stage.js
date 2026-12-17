import * as T from 'three'
import { studio, V } from '../world/studio'
export function stage(host, S, id, tint) {
  const low = S.quality === 0 || (S.quality === 4 && innerWidth < 830)
  const R = new T.WebGLRenderer({
      antialias: !low,
      powerPreference: 'high-performance',
    }),
    canvas = R.domElement
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.05, 100)
  host.append(canvas)
  const K = studio(scene, low),
    { box, cyl, group, mesh, rod, metal, brass, cream, wood, label } = K
  const bg = group(scene),
    floor = group(scene),
    dynamic = group(scene)
  const light = new T.MeshBasicMaterial({ color: 0xffedbe }),
    paint = new T.MeshBasicMaterial({ color: tint })
  const steel = 0x405257,
    slate = 0x233339
  scene.background = new T.Color(0x132327)
  scene.fog = new T.FogExp2(0x18282f, 0.011)
  const key = new T.DirectionalLight(0xffedd3, 2.21)
  key.position.set(-5, 11, 7)
  key.castShadow = !low
  Object.assign(key.shadow.camera, {
    left: -9,
    right: 9,
    bottom: -9,
    top: 9,
    near: 0.1,
    far: 34,
  })
  key.shadow.mapSize.setScalar(S.quality >= 2 && S.quality < 4 ? 2048 : 1024)
  key.shadow.normalBias = 0.022
  R.shadowMap.enabled = !low
  R.shadowMap.type = T.PCFShadowMap
  scene.add(key, new T.HemisphereLight(0xe3faff, 0xb6aa94, 1.86))
  box(bg, 0, -1.19, 0, 90, 0.53, 80, slate)
  box(bg, 0, -0.45, 0, 12.32, 0.82, 9.67, metal, 0.15)
  box(
    bg,
    0,
    -0.068,
    0,
    12,
    0.102,
    9.34,
    [0x647778, 0x654834, 0x567849, 0xc5afa1, 0x45483c, 0x264956][id],
    0.05,
  )
  for (let side of [-1, 1]) {
    box(bg, 0, -0.016, 4.71 * side, 12.08, 0.054, 0.061, paint)
    box(bg, 6.04 * side, -0.016, 0, 0.062, 0.054, 9.46, paint)
    for (let j = -8; j <= 8; j++) {
      const x = j * 1.55
      box(bg, x, -0.43, side * 5.42, 1.541, 0.38, 1.12, steel, 0.02)
      box(bg, x, -0.12, side * 5.44, 0.091, 0.085, 1, metal)
      box(bg, side * 6.81, -0.34, x, 1.25, 0.31, 1.53, steel)
      for (let n = 0; n < 3; n++)
        box(bg, side * 6.86, -0.158, x + n * 0.135, 0.88, 0.024, 0.08, metal)
      const r = mesh(
        bg,
        new T.DodecahedronGeometry(1),
        j % 2 ? 0x4e4c41 : 0x685c49,
        side * 9.65,
        -0.28,
        x,
      )
      r.rotation.y = j
      r.scale.set(1.4, 1.87 + Math.cos(j), 1.48)
      if (j % 2 === 0) {
        box(bg, x, 1.08, -7.43, 3.08, 3.77, 0.2, steel)
        box(bg, x, 1.54, -7.27, 2.91, 1.31, 0.15, 0x15353e)
        box(bg, x, 2.58, -7.07, 2.38, 0.081, 0.25, light)
        box(bg, x + 1.46, 1.26, -7, 0.18, 4.11, 0.39, metal)
      }
    }
    for (let j = -4; j < 5; j++) {
      box(
        bg,
        j * 1.42,
        -0.008,
        4.84 * side,
        0.98,
        0.06,
        0.156,
        j % 2 ? brass : metal,
      )
      box(
        bg,
        side * 6.21,
        0.012,
        j * 1.04,
        0.208,
        0.08,
        0.721,
        j % 2 ? steel : light,
      )
    }
    for (let j of [-1, 1]) {
      const g = group(bg, side * 5.88, 0, j * 4.57)
      cyl(g, 0, 0.165, 0, 0.189, 0.32, metal)
      cyl(g, 0, 0.35, 0, 0.168, 0.089, light)
      if (j < 0) {
        rod(g, [0, 0.33, 0], [0, 1.65, 0], 0.045, brass)
        box(g, 0, 1.62, 0, 0.39, 0.281, 0.54, cream, 0.06)
        cyl(g, 0, 1.61, 0.297, 0.103, 0.151, metal).rotation.x = 1.57
      }
    }
  }
  label(
    bg,
    0,
    0.65,
    -6.91,
    4.77,
    0.68,
    'TEST BAY    /    0' + (id + 1),
    '',
    '#1d3436',
    tint,
  )
  K.bake(bg)
  let ratio = low
      ? 0.88
      : S.quality === 4
        ? 1.12
        : [0.83, 1, 1.3, 1.7][S.quality],
    width = 0,
    height = 0,
    t = 0,
    total = 0,
    count = 0
  const aim = new V(),
    ray = new T.Raycaster(),
    plane = new T.Plane(new V(0, 1, 0), 0)
  let pinch = 1,
    zoom = 1,
    angle = 0.98,
    yaw = 0,
    custom = false,
    span = 12.2
  function view(
    scale = 1,
    tilt = 0.98,
    turn = 0,
    x = 0,
    z = 0,
    breadth = 12.2,
  ) {
    zoom = scale
    angle = tilt
    yaw = turn
    aim.set(x, 0, z)
    span = breadth
    custom = false
    position()
  }
  function position() {
    const d =
      ((Math.max(9.8, span / camera.aspect) * 1.71) / zoom / pinch) *
      (height < 510 ? 1.36 : height < 650 ? 1.12 : 1)
    camera.position
      .set(
        Math.sin(yaw) * Math.cos(angle) * d,
        Math.sin(angle) * d,
        Math.cos(yaw) * Math.cos(angle) * d,
      )
      .add(aim)
    camera.lookAt(aim)
    camera.updateMatrixWorld()
  }
  function resize() {
    width = host.clientWidth || 1
    height = host.clientHeight || 1
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    R.setPixelRatio(Math.min(devicePixelRatio, ratio))
    R.setSize(width, height, false)
    if (!custom) position()
  }
  const touches = new Map()
  let startDist = 0,
    originalZoom = 1
  const distance = () => {
    const [a, b] = touches.values()
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  host.addEventListener('pointerdown', (e) => {
    if (e.target !== canvas || e.pointerType !== 'touch' || id === 3) return
    touches.set(e.pointerId, e)
    if (touches.size === 2) {
      startDist = distance()
      originalZoom = pinch
    }
  })
  host.addEventListener('pointermove', (e) => {
    if (!touches.has(e.pointerId)) return
    touches.set(e.pointerId, e)
    if (touches.size === 2 && !custom && startDist) {
      pinch = T.MathUtils.clamp(
        (originalZoom * distance()) / startDist,
        0.77,
        1.8,
      )
      position()
    }
  })
  for (const name of ['pointerup', 'pointercancel'])
    host.addEventListener(name, (e) => touches.delete(e.pointerId))
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  function pointer(e) {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        1 - ((e.clientY - r.top) / r.height) * 2,
      ),
      camera,
    )
    return ray.ray.intersectPlane(plane, new V()) || new V(99, 0, 99)
  }
  function render(dt, delta) {
    if (!S.reduce) t += dt
    if (S.quality === 4 && delta > 0 && delta < 200) {
      total += delta
      count++
      if (total > 2600) {
        const next = T.MathUtils.clamp(
          ratio + (total / count > 38 ? -0.12 : total / count < 19 ? 0.08 : 0),
          0.66,
          low ? 0.98 : 1.38,
        )
        if (next !== ratio) {
          ratio = next
          resize()
        }
        total = count = 0
      }
    }
    R.render(scene, camera)
    if (S.debug)
      canvas.dataset.metrics = JSON.stringify({
        calls: R.info.render.calls,
        frames: R.info.render.frame,
        triangles: R.info.render.triangles,
      })
  }
  const dispose = () => {
    observer.disconnect()
    const res = new Set()
    scene.traverse((o) => {
      if (o.geometry) res.add(o.geometry)
      if (o.material) {
        res.add(o.material)
        if (o.material.map) res.add(o.material.map)
      }
      if (o.isInstancedMesh) o.dispose()
    })
    res.forEach((o) => o.dispose())
    key.shadow.dispose()
    R.dispose()
    R.forceContextLoss()
  }
  return {
    ...K,
    T,
    V,
    zooming: () => touches.size > 1,
    unzoom() {
      pinch = 1
      if (!custom) position()
    },
    floor,
    dynamic,
    low,
    view,
    camera,
    canvas,
    pointer,
    render,
    dispose,
    customView() {
      custom = true
    },
  }
}
