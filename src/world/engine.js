import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import {
  sites,
  base,
  ground,
  blocked,
  doors,
  random,
  hypot,
  clamp,
  sin,
  cos,
  PI,
  smooth,
} from '../geo'
import { environment } from './environment'
import { campus, V, kit } from './campus'
import { life } from './life'
import { controls } from './controls'
export async function create(canvas, S, progress, go, hint) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  let A = {},
    done = 0
  await Promise.all(
    Object.entries({
      sky: 'sky.hdr',
      sand: 'aerial_beach_02.jpg',
      grit: 'rocky_terrain_02.jpg',
      rock: 'coast_sand_rocks_02.jpg',
      palm0: 'palm0.glb',
      palm1: 'palm1.glb',
      sloop: 'sloop.glb',
      telescope: 'telescope.glb',
    }).map(async ([key, file]) => {
      let loader = file.endsWith('glb')
        ? new GLTFLoader()
        : key === 'sky'
          ? new HDRLoader()
          : new T.TextureLoader()
      let data = await loader.loadAsync('/assets/' + file)
      if (data.scene) {
        data.scene.traverse((m) => {
          if (m.isMesh) m.material.side = T.DoubleSide
        })
        A[key] = data.scene
      } else {
        data.wrapS = data.wrapT = T.RepeatWrapping
        if (key !== 'sky') data.colorSpace = T.SRGBColorSpace
        A[key] = data
      }
      progress(++done / 9)
    }),
  )
  let scene = new T.Scene(),
    camera = new T.PerspectiveCamera(43, 1, 0.12, 4100)
  A.sky.mapping = T.EquirectangularReflectionMapping
  scene.environment = A.sky
  scene.fog = new T.FogExp2(0xffe7cc, 0.0018)
  let sun = new T.DirectionalLight(),
    fill = new T.HemisphereLight(0xfff9ee, 0xabbaa9)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -108,
    right: 108,
    top: 102,
    bottom: -102,
    near: 2,
    far: 420,
  })
  sun.shadow.normalBias = 0.088
  sun.shadow.bias = -0.00018
  scene.add(sun, fill)
  let U = {}
  for (let key of [
    't',
    'wind',
    'light',
    'cloud',
    'rain',
    'quality',
    'sun',
    'haze',
  ])
    U[key] = { value: 0 }
  let { land, mat } = environment(scene, A, U),
    camp = campus(scene, A),
    animate = life(scene, A, U)
  let C = controls(canvas, camera, camp.sites3, land, S, go, hint, scene)
  let adaptive = innerWidth < 650 ? 0 : 1,
    q = -1,
    stamp = '',
    last = 0,
    elapsed = 0,
    samples = 0,
    t = 0,
    frame = 0,
    active = false,
    night = false,
    wet = false
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, [0.68, 0.93, 1.35, 2][q]))
    renderer.setSize(innerWidth, innerHeight, false)
  }
  function lighting() {
    let [x, y, z, color, intensity, sky, ambient] = [
      [-0.6, 0.16, -0.65, 0xffac71, 2.45, 0xffc594, 1.47],
      [-0.8, 0.75, 0.15, 0xffe3bc, 2.8, 0xc5e5f7, 1.73],
      [0.5, 1, 0.4, 0xfff2d2, 2.65, 0xbfe6ff, 1.7],
      [-0.57, 0.28, -0.78, 0xffdaab, 3.96, 0xffdbad, 1.88],
      [-0.47, 0.13, -0.9, 0xff975a, 2.4, 0xffac81, 1.23],
      [0.3, 0.5, -0.8, 0x94bdff, 0.59, 0x233451, 0.29],
    ][S.hour]
    let [cloud, wind, fog, rain] = [
      [0, 0.8, 0.0015, 0],
      [0.12, 1, 0.0019, 0],
      [0.88, 1.5, 0.0036, 0],
      [0.95, 2.1, 0.006, 1],
      [0.48, 0.76, 0.0085, 0],
      [0.31, 1.1, 0.0037, 0.46],
    ][S.weather]
    night = S.hour === 5
    wet = rain === 1
    sun.position.set(x, y, z).normalize().multiplyScalar(195)
    sun.color.setHex(color)
    sun.intensity = intensity * (1 - cloud * 0.83)
    fill.intensity = ambient * (1 + cloud * 0.17)
    scene.environmentIntensity = night ? 0.035 : 0.21
    scene.fog.color
      .setHex(sky)
      .lerp(new T.Color(night ? 0x324362 : 0x99adbf), cloud)
    scene.fog.density = fog * Math.min(1, innerWidth / innerHeight)
    mat.roughness = 0.94 - rain * 0.6
    for (let [k, v] of Object.entries({
      sun: sun.position.clone().normalize(),
      haze: scene.fog.color,
      light: night ? 0.058 : 0.98 - 0.34 * cloud,
      wind,
      rain,
      cloud,
      quality: q / 3,
    }))
      U[k].value = v
    let size = [512, 1024, 2048, 4096][q]
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.map?.dispose()
      sun.shadow.map = null
      sun.shadow.mapSize.set(size, size)
    }
    renderer.shadowMap.needsUpdate = true
    resize()
  }
  Object.assign(S, { islandScene: scene, islandCamera: camera })
  function loop(now) {
    if (!active) return
    frame = requestAnimationFrame(loop)
    let dt = Math.min((now - last) / 1000, 0.09)
    last = now
    if (S.quality === 4) {
      elapsed += dt
      samples++
      if (elapsed > 4) {
        let fps = samples / elapsed
        adaptive = clamp(adaptive + (fps < 27 ? -1 : fps > 54 ? 1 : 0), 0, 3)
        samples = elapsed = 0
      }
    }
    q = S.quality === 4 ? adaptive : S.quality
    let key = [q, S.weather, S.hour].join()
    if (stamp !== key) {
      stamp = key
      lighting()
    }
    if (!S.reduce) t += dt
    S.level = q
    U.t.value = t
    C.step(dt)
    camp.update(C.selected, C.open, night, t)
    animate(camera, t, q, wet)
    renderer.render(scene, camera)
    if (S.debug)
      canvas.dataset.view = JSON.stringify({
        pos: camera.position.toArray(),
        calls: renderer.info.render.calls,
        tris: renderer.info.render.triangles,
        q,
      })
  }
  function sync() {
    cancelAnimationFrame(frame)
    active = !document.hidden && S.live
    if (active) {
      last = performance.now()
      loop(last)
    }
  }
  window.addEventListener('resize', () => {
    stamp = ''
    resize()
  })
  document.addEventListener('visibilitychange', sync)
  progress(1)
  sync()
  return { C, sync }
}
