import { hangar } from '../arena/hub'
import { showrooms } from './showrooms'
import * as T from 'three'
import { studio, V } from './studio'
import { office } from './office'
import { exhibits } from './exhibits'
const clamp = T.MathUtils.clamp
export function room(host, l, S, items, select) {
  const k = l.kind,
    low =
      S.quality === 0 ||
      (S.quality === 4 &&
        (innerWidth < 800 || navigator.hardwareConcurrency < 6))
  const canvas = document.createElement('canvas')
  if (!canvas.getContext('webgl2', { antialias: true })) throw Error('No WebGL')
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(44, 1, 0.035, 80)
  const K = studio(scene, low),
    { group, box, wood, oak, cream, metal, brass, objects, animations } = K
  const p = group(scene)
  const round = ['lab', 'mission', 'signal', 'pavilion'].includes(k),
    industrial = ['arena', 'model', 'chip', 'settings'].includes(k)
  const deck = ['core', 'book', 'score', 'signal', 'career', 'guide'].includes(
    k,
  )
  const wall = industrial ? 0x35434a : k === 'hand' ? 0xf4f5ef : cream
  for (let i = -15; i <= 15; i++) {
    const plank = box(
      p,
      0,
      -0.045,
      i * 0.34,
      12,
      0.09,
      0.337,
      deck ? (i % 3 ? wood : 0xd89753) : industrial ? metal : 0xb7b8ae,
    )
  }
  if (round) {
    for (let i = -10; i <= 10; i++) {
      const a = i * 0.244,
        u = group(p, 4.5 * Math.sin(a), 0, -4.5 * Math.cos(a), -a)
      box(u, 0, 0.26, 0, 1.13, 0.52, 0.13, k === 'signal' ? 0xb4442c : wall)
      box(u, 0, 3.25, 0, 1.13, 0.24, 0.21, metal)
      box(u, 0.55, 1.91, 0, 0.071, 3.86, 0.13, metal)
      box(u, 0, 0.57, 0, 1.13, 0.081, 0.22, wood)
      box(u, 0, 3.55, 2.2, 0.14, 0.19, 4.6, metal).rotation.x = -0.24
    }
  } else {
    const back = k === 'core' ? -2.75 : -3.65
    for (let i = -4; i <= 4; i++) {
      const x = i * (k === 'hand' ? 1.22 : 1.62)
      box(p, x, 1.98, back, 0.114, 3.96, 0.16, deck ? oak : metal)
      box(p, x, 3.63, 0, 0.14, 0.23, 10, industrial ? metal : wood)
      if (k === 'core' && Math.abs(i) > 1)
        for (let j = -4; j <= 4; j++)
          box(p, x + j * 0.16, 1.95, back + 0.11, 0.055, 3.9, 0.12, wood)
    }
    for (let side of [-1, 1]) {
      box(p, side * 4.61, 1.88, 0, 0.16, 3.8, 10, wall)
      box(p, side * 3.9, 1.88, back, 1.34, 3.8, 0.18, wall)
    }
    box(p, 0, 3.42, back, 12, 0.38, 0.24, industrial ? metal : oak)
    box(p, 0, 2.87, back, 12, 0.065, 0.13, metal)
    if (k !== 'core' && k !== 'foundry')
      box(p, 0, 0.31, back, 12, 0.62, 0.16, wall)
  }
  box(p, 0, 3.91, 0, 12, 0.17, 10, wall)
  if (k === 'model') box(p, 0, 1.9, -3.6, 12, 4, 0.2, 0x25323a)
  const ambient = new T.HemisphereLight(0xfff6e1, 0xf9bd92)
  const sun = new T.DirectionalLight(),
    practical = new T.PointLight(0xffb65a, 3, 8)
  practical.position.set(1, 2.74, 1)
  scene.add(sun, ambient, practical)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -5,
    right: 5,
    top: 5,
    bottom: -5,
    near: 0.1,
    far: 24,
  })
  sun.shadow.mapSize.setScalar(
    low ? 512 : S.quality >= 2 && S.quality !== 4 ? 2048 : 1024,
  )
  sun.shadow.normalBias = 0.009
  sun.shadow.bias = -0.00023
  const viewMat = new T.MeshBasicMaterial({ color: 0xfff5da })
  const view = new T.Mesh(new T.PlaneGeometry(38, 19), viewMat)
  view.position.set(
    0,
    k === 'career' ? 3.1 : k === 'signal' || k === 'chip' ? 0.64 : -3.6,
    -14,
  )
  scene.add(view)
  let dead = false,
    version = 0,
    frame = 0,
    last = 0,
    elapsed = 0,
    selected = -1,
    hover = -1,
    drag,
    guide = false,
    hidden = false
  const reduced = () =>
    S.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches
  const rainGeo = new T.BufferGeometry(),
    drops = []
  for (let j = 0; j < (low ? 170 : 600); j++) {
    const x = Math.random() * 15 - 7.5,
      y = Math.random() * 9 - 1,
      z = -5 - Math.random() * 2
    drops.push(x, y, z, x + 0.018, y + 0.17, z)
  }
  rainGeo.setAttribute('position', new T.Float32BufferAttribute(drops, 3))
  const rain = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({
      color: 0xeaf6ff,
      opacity: 0.46,
      transparent: true,
    }),
  )
  scene.add(rain)
  function lighting() {
    const night = S.hour === 5,
      storm = S.weather === 3,
      cloud = [0, 0.12, 0.88, 0.95, 0.48, 0.31][S.weather]
    const [x, y, z] = [
      [-6, 2, -7],
      [-7, 6, -7],
      [5, 8, -8],
      [-6, 3.8, -9],
      [-5, 2, -9],
      [3, 5, -8],
    ][S.hour]
    sun.position.set(x, y, z)
    sun.color.setHex(
      [0xffb584, 0xffe8c6, 0xfffae4, 0xffd19b, 0xff9555, 0x9abfff][S.hour],
    )
    sun.intensity = night ? 0.54 : (1 - cloud) * 3.1
    ambient.color.setHex(night ? 0x83a7ed : storm ? 0xb6cfeb : 0xfff8ee)
    ambient.intensity =
      k === 'model' ? 0.65 : night ? 0.78 : storm ? 1.28 : 1.67
    practical.intensity = night ? 14 : storm ? 7 : 2.3
    renderer.shadowMap.needsUpdate = true
    rain.visible = storm
    viewMat.color.setHex(
      storm
        ? 0x8fabc4
        : S.weather === 4
          ? 0xcedeeb
          : S.hour === 4
            ? 0xffb486
            : 0xffffff,
    )
    scene.background = new T.Color(night ? 0x192846 : 0xbddbe6)
    if (k === 'model' || k === 'arena') {
      host.dataset.ready = 'true'
      return
    }
    const id = ++version
    new T.TextureLoader().load(
      '/views/' +
        ({ pavilion: 'hand', foundry: 'data' }[k] || k) +
        (night ? 5 : S.hour === 2 || S.hour === 1 ? 2 : 3) +
        '.jpg',
      (tex) => {
        if (dead || id !== version) {
          tex.dispose()
          return
        }
        tex.colorSpace = T.SRGBColorSpace
        viewMat.map?.dispose()
        viewMat.map = tex
        viewMat.needsUpdate = true
        Promise.resolve(K.model).then(() => {
          host.dataset.ready = 'true'
          refresh()
        })
      },
      undefined,
      () => {
        host.dataset.ready = 'fallback'
      },
    )
  }
  if (k === 'arena') hangar(K, p, items, low)
  else if (k === 'core') office(K, p)
  else if (['pavilion', 'foundry'].includes(k)) showrooms(K, p, l, items)
  else exhibits(K, p, k, items)
  K.bake(p)
  const ray = new T.Raycaster()
  const prompt = document.createElement('span')
  prompt.className = 'tooltip'
  prompt.hidden = true
  const unique = objects.filter(
    (obj, i) => objects.findLastIndex((a) => a.index === obj.index) === i,
  )
  const badges = unique.map(({ o, index }) => {
    const b = document.createElement('button')
    b.textContent = items[index].name
    b.className = 'pin'
    b.hidden = true
    b.onclick = () => select(index)
    return b
  })
  canvas.setAttribute(
    'aria-label',
    l.name + '. Drag to look around. Use Objects for keyboard access.',
  )
  host.replaceChildren(canvas, prompt, ...badges)
  const shots = {
    arena: [0, 1.86, 4.34, 1.38],
    core: [1.13, 1.71, 3.94, 1.06],
    lab: [-0.38, 1.89, 4.04, 1.3],
    pavilion: [0.32, 1.72, 4.34, 1.36],
    foundry: [-0.48, 1.89, 4.28, 1.29],
    hand: [0.78, 1.52, 3.42, 1.39],
    data: [-1.27, 1.96, 3.6, 1.06],
    score: [-0.8, 1.79, 3.3, 1.04],
    chip: [0.71, 1.65, 3.9, 1.25],
    book: [-1.11, 1.55, 3.62, 1.13],
    mission: [0, 1.53, 3.49, 1.4],
    signal: [1.12, 1.72, 3.54, 1.28],
    career: [-1.11, 1.5, 3.47, 1.04],
    model: [0, 1.73, 3.8, 1.3],
    settings: [0.64, 1.92, 3.53, 1],
    guide: [0, 1.79, 3.95, 1.32],
  }
  const [sx, sy, sz, ty] = shots[k]
  const entry = new V(sx, sy, sz),
    eye = entry.clone(),
    look = new V(0, ty, 0),
    dest = new V(),
    target = new V()
  const angles = [
    { a: 0, b: 0, zoom: 1 },
    { a: 0, b: 0, zoom: 1 },
  ]
  const premier = k === 'pavilion' && !sessionStorage.getItem('pavilion-intro')
  if (premier) sessionStorage.setItem('pavilion-intro', '1')
  let entryAmount = reduced() || (k === 'pavilion' && !premier) ? 0 : 1
  const entrance = ['arena', 'hand', 'model', 'book', 'pavilion'].includes(k)
  const wings = entrance
    ? [-1, 1].map((side) => {
        const g = group(scene)
        box(g, 0, 1.8, 0, 2.9, 4, 0.13, k === 'book' ? wood : wall)
        box(
          g,
          -side * 1.32,
          1.8,
          0.11,
          0.044,
          4,
          0.05,
          k === 'model' ? brass : metal,
        )
        return g
      })
    : []
  function bounds(o) {
    return new T.Box3().setFromObject(o).getCenter(new V())
  }
  for (const obj of objects) {
    obj.center = bounds(obj.o)
    obj.amount = 0
  }
  // Project a safe point beside a station into the companion's small render layer.
  // Recheck when the camera moves. Reject paths hidden by equipment or walls.
  const dockIndex = {
    core: 1,
    lab: 0,
    pavilion: 1,
    foundry: 0,
    chip: 0,
    book: 0,
    mission: 0,
    model: 0,
    signal: 0,
    career: 0,
  }
  const dock = unique.find((o) => o.index === dockIndex[k])?.center
  const hoverPoint = new V(),
    projected = new V(),
    sight = new T.Raycaster()
  let lastCheck = -Infinity
  function companionAnchor() {
    if (
      !dock ||
      selected >= 0 ||
      guide ||
      hidden ||
      entryAmount > 0 ||
      innerWidth < 810
    ) {
      S.dock = null
      return
    }
    const now = performance.now()
    if (now - lastCheck < 155 && eye.distanceToSquared(dest) > 0.00001) return
    lastCheck = now
    hoverPoint.copy(dock)
    hoverPoint.y = clamp(dock.y + 0.61, 1.48, 2.42)
    hoverPoint.z += 0.47
    projected.copy(hoverPoint).project(camera)
    const x = (1 + projected.x) * 0.5,
      y = (1 - projected.y) * 0.5
    S.dock = null
    if (x < 0.13 || x > 0.85 || y < 0.19 || y > 0.76 || projected.z > 1) return
    const direction = projected.copy(hoverPoint).sub(camera.position)
    sight.far = direction.length() - 0.15
    sight.set(camera.position, direction.normalize())
    if (sight.intersectObject(p, true).length) return
    S.dock = {
      x: x < 0.5 ? Math.max(0.085, x - 0.126) : Math.min(0.91, x + 0.125),
      y,
    }
  }
  function aim() {
    const obj = unique.find((o) => o.index === selected),
      mode = angles[+!!obj]
    target.copy(obj ? obj.center : new V(0, ty, 0))
    let arm = obj
      ? new V(0, 0.43, 1).normalize().multiplyScalar(obj.dist || 2.35)
      : entry.clone().sub(target)
    if (obj && ['model', 'data'].includes(k)) {
      target.set(0, 1.47, 0)
      arm
        .set(0, 0.76, 3.18)
        .multiplyScalar(mode.zoom)
        .applyAxisAngle(new V(0, 1, 0), mode.a)
    }
    if (
      (k === 'signal' && selected === 4) ||
      (k === 'career' && selected === 3)
    ) {
      target.set(0, 1.45, -6)
      arm.set(0, 0, 4)
    }
    if (k === 'pavilion' && selected === 0) arm.set(0, 0.08, 4.1)
    if (k === 'core' && selected === 7) {
      target.set(0.3, 1.65, -7)
      arm.set(0, 0, 5)
    }
    arm
      .applyAxisAngle(new V(1, 0, 0), mode.b)
      .applyAxisAngle(new V(0, 1, 0), mode.a)
    dest.copy(target).addScaledVector(arm, mode.zoom)
    dest.y = clamp(dest.y, 0.58, 3.21)
    dest.x = clamp(dest.x, -3.54, 3.54)
    dest.z = clamp(dest.z, -2.45, 4.39)
  }
  function draw(dt) {
    if (dead) return
    aim()
    const f = reduced() ? 1 : 1 - Math.exp(-dt * 10)
    entryAmount = reduced()
      ? 0
      : Math.max(0, entryAmount - dt * (premier ? 1 : 1.72))
    eye.lerp(dest, f)
    look.lerp(target, f)
    camera.position.copy(eye)
    if (k === 'mission') camera.position.y -= entryAmount * 0.8
    else camera.position.z += entryAmount * 0.61
    wings.forEach((g, i) => {
      g.visible = entryAmount > 0
      g.position.set(
        (i ? 1 : -1) * (1.45 + (1 - entryAmount) * 2.5),
        0,
        sz - 1.45,
      )
    })
    if (k === 'pavilion') {
      practical.intensity = 2 + 6 * (1 - entryAmount)
      camera.position.x += entryAmount * 0.62
    }
    camera.lookAt(look)
    camera.clearViewOffset()
    if (selected >= 0 && innerWidth > 800)
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        -0.0 + innerWidth * 0.16,
        0,
        innerWidth,
        innerHeight,
      )
    if (selected >= 0 && innerWidth <= 800)
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        0,
        innerHeight * 0.22,
        innerWidth,
        innerHeight,
      )
    for (const o of objects) {
      o.amount += ((o.index === selected ? 1 : 0) - o.amount) * f
      o.move?.(o.amount)
    }
    if (!reduced()) elapsed += dt
    rain.position.y = -((elapsed * 6) % 4)
    for (const a of animations) a(elapsed, selected, reduced())
    renderer.render(scene, camera)
    companionAnchor()
    if (S.debug)
      canvas.dataset.metrics = JSON.stringify({
        calls: renderer.info.render.calls,
        tris: renderer.info.render.triangles,
        width: canvas.width,
        height: canvas.height,
        frames: renderer.info.render.frame,
      })
    if (guide)
      unique.forEach(({ center }, i) => {
        const v = center.clone().project(camera),
          b = badges[i]
        b.style.left =
          clamp((0.5 + v.x * 0.5) * innerWidth, 88, innerWidth - 88) + 'px'
        b.style.top =
          clamp((0.5 - v.y * 0.5) * innerHeight, 90, innerHeight - 88) + 'px'
      })
  }
  let sampleTime = 0,
    samples = 0,
    adaptive = low ? 0.83 : 1.12
  function loop(t) {
    frame = 0
    if (dead || document.hidden) return
    if (t - last >= (low ? 31 : 14)) {
      const delta = t - last
      if (S.quality === 4 && delta < 250) {
        sampleTime += delta
        samples++
        if (sampleTime >= 3000) {
          const fps = (samples * 1000) / sampleTime
          const next = clamp(
            adaptive +
              (fps < (low ? 23 : 31)
                ? -0.125
                : fps > (low ? 28 : 55)
                  ? 0.065
                  : 0),
            0.65,
            low ? 0.93 : 1.35,
          )
          if (next !== adaptive) {
            adaptive = next
            renderer.setPixelRatio(Math.min(adaptive, devicePixelRatio))
          }
          sampleTime = 0
          samples = 0
        }
      }
      draw(Math.min(0.09, delta / 1000))
      last = t
    }
    if (
      !reduced() &&
      (animations.length ||
        rain.visible ||
        entryAmount ||
        eye.distanceToSquared(dest) > 0.000001 ||
        look.distanceToSquared(target) > 0.000001 ||
        objects.some(
          (o) => Math.abs(o.amount - (o.index === selected ? 1 : 0)) > 0.001,
        ))
    )
      frame = requestAnimationFrame(loop)
  }
  function refresh() {
    if (dead) return
    draw(reduced() ? 1 : 0)
    if (!frame && !reduced() && !document.hidden)
      frame = requestAnimationFrame(loop)
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.fov = ['pavilion', 'foundry'].includes(k)
      ? camera.aspect < 1
        ? 69
        : 52
      : camera.aspect < 1
        ? 57
        : 44
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        S.quality === 4 ? adaptive : [0.85, 1, 1.25, 1.65][S.quality],
      ),
    )
    renderer.setSize(innerWidth, innerHeight, false)
    refresh()
  }
  function hit(e) {
    ray.setFromCamera(
      new T.Vector2(
        (2 * e.clientX) / innerWidth - 1,
        1 - (2 * e.clientY) / innerHeight,
      ),
      camera,
    )
    let o = ray.intersectObject(p, true)[0]?.object
    while (o && o.userData.index == null) o = o.parent
    return o?.userData.index ?? -1
  }
  function highlight(i) {
    if (hover === i) return
    for (const obj of objects)
      if (obj.index === hover || obj.index === i)
        obj.o.traverse((m) => {
          if (m.material?.emissive) {
            if (!m.userData.highlight) {
              m.material = m.material.clone()
              m.userData.highlight = m.material.emissive.clone()
            }
            m.material.emissive.copy(m.userData.highlight)
            if (obj.index === i) m.material.emissive.add(new T.Color(0x553207))
          }
        })
    hover = i
    canvas.style.cursor = i < 0 ? 'grab' : 'pointer'
    prompt.hidden = i < 0 || hidden
    if (i >= 0) prompt.textContent = items[i].name
    refresh()
  }
  function rotate(dx, dy) {
    const a = angles[+(selected >= 0)]
    a.a = clamp(a.a - dx * 0.004, -0.85, 0.85)
    a.b = clamp(a.b + dy * 0.003, -0.4, 0.25)
    refresh()
  }
  canvas.onpointerdown = (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: false }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (drag) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y
      if (drag.moved || Math.hypot(dx, dy) > 5) {
        drag.moved = true
        drag.x = e.clientX
        drag.y = e.clientY
        highlight(-1)
        rotate(dx, dy)
      }
    } else if (selected < 0) {
      highlight(hit(e))
      prompt.style.left = clamp(e.clientX, 96, innerWidth - 96) + 'px'
      prompt.style.top = Math.max(65, e.clientY - 42) + 'px'
    }
  }
  canvas.onpointerup = (e) => {
    const i = drag && !drag.moved ? hit(e) : -1
    drag = null
    if (i >= 0 && selected < 0) select(i)
  }
  canvas.onlostpointercapture = () => (drag = null)
  canvas.onpointerleave = () => highlight(-1)
  canvas.onwheel = (e) => {
    const a = angles[+(selected >= 0)]
    a.zoom = clamp(a.zoom + e.deltaY * 0.001, 0.65, 1.25)
    refresh()
  }
  function focus(i) {
    selected = i
    angles[1] = { a: 0, b: 0, zoom: 1 }
    highlight(-1)
    discover(false)
    refresh()
  }
  function discover(show) {
    guide = show
    for (const b of badges) b.hidden = !show
    refresh()
  }
  function skip() {
    entryAmount = 0
    aim()
    eye.copy(dest)
    look.copy(target)
    refresh()
  }
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', refresh)
  lighting()
  resize()
  return {
    focus,
    rotate,
    discover,
    skip,
    lighting,
    refresh,
    resize,
    simulate(detail) {
      K.simulate?.(detail)
      refresh()
    },
    hide(value) {
      hidden = value
      highlight(-1)
      discover(false)
    },
    dispose() {
      S.dock = null
      dead = true
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', refresh)
      const resources = new Set()
      scene.traverse((o) => {
        if (o.geometry) resources.add(o.geometry)
        if (o.material) {
          resources.add(o.material)
          if (o.material.map) resources.add(o.material.map)
        }
      })
      resources.forEach((r) => r.dispose())
      sun.shadow.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
