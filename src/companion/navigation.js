import * as T from 'three'
import { ground, blocked, sites } from '../geo'
import { rig } from './rig'
// The world supplies a camera only while its renderer is active.
export function companionFlight(canvas, S, button) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1.94, 1.94, 1.94, -1.94, 0.02, 20)
  camera.position.set(0, 0.08, 6)
  const sun = new T.DirectionalLight(0xffeed4, 2.22),
    rim = new T.DirectionalLight(0x88e9ff, 3)
  sun.position.set(-3, 5, 4)
  rim.position.set(2, 2, -4)
  scene.add(new T.HemisphereLight(0xffffff, 0x9ea6b9, 1.89), sun, rim)
  let model,
    q = -1,
    world = false,
    t = 0,
    angle = 0.18,
    size = 0
  const pos = new T.Vector3(),
    vel = new T.Vector3(),
    v = new T.Vector3(),
    goal = new T.Vector3()
  const anchor = new T.Vector2(),
    speed = new T.Vector2(),
    target = new T.Vector2()
  function clear(x, z) {
    return (
      !blocked(x, z) &&
      sites.every((s) => Math.hypot(s.x - x, s.z - z) > s.r * 0.93 + 0.25)
    )
  }
  function follow(cam, dt, reduce) {
    const [x, z, yaw] = S.position
    const y = ground(x, z) + 1.66
    let found = false
    for (const [side, lead] of [
      [1.07, 0.28],
      [-1.07, 0.28],
      [0.7, -0.36],
      [-0.7, -0.36],
      [0, -0.68],
    ]) {
      const u = x + Math.cos(yaw) * side + Math.sin(yaw) * lead,
        w = z + Math.sin(yaw) * side - Math.cos(yaw) * lead
      if (!clear(u, w) || ground(u, w) > y - 0.45) continue
      goal.set(u, Math.max(y, ground(u, w) + 1), w)
      found = true
      break
    }
    if (!found) return false
    if (!world || reduce || pos.distanceTo(goal) > 5) {
      pos.copy(goal)
      vel.setScalar(0)
    } else {
      const steps = Math.ceil(dt / 0.015)
      for (let i = 0; i < steps; i++) {
        const d = dt / steps
        vel
          .addScaledVector(v.copy(goal).sub(pos), 65 * d)
          .multiplyScalar(Math.exp(-11 * d))
        v.copy(pos).addScaledVector(vel, d)
        if (clear(v.x, v.z)) pos.copy(v)
        else {
          vel.setScalar(0)
          return false
        }
      }
    }
    pos.y = Math.max(pos.y, ground(pos.x, pos.z) + 0.43)
    if (Math.hypot(x - pos.x, z - pos.z) < 0.46) return false
    v.copy(pos).project(cam)
    if (Math.abs(v.x) > 0.88 || Math.abs(v.y) > 0.8 || Math.abs(v.z) > 1)
      return false
    button.style.left = ((v.x + 1) * innerWidth) / 2 + 'px'
    button.style.top = ((1 - v.y) * innerHeight) / 2 + 'px'
    return true
  }
  function detach() {
    model?.root.removeFromParent()
    model?.root.position.setScalar(0)
    world = false
    canvas.hidden = false
  }
  function draw(state, dt) {
    const { reduce, mood, location, gaze, followMode, still, showcase, view } =
      state
    const tier =
      S.quality === 4
        ? S.live
          ? (S.level ?? 1)
          : innerWidth < 700
            ? 0
            : 1
        : S.quality
    if (q !== tier) {
      detach()
      model?.dispose()
      model = rig(tier)
      q = tier
      size = 0
    }
    const nowWorld =
      !showcase &&
      S.live &&
      S.mode === 1 &&
      followMode &&
      S.islandScene &&
      follow(S.islandCamera, dt, reduce)
    if (!nowWorld && world) detach()
    if (!reduce && !still) t += dt * (location === 'book' ? 0.65 : 1)
    const root = model.root
    const w = innerWidth,
      h = innerHeight
    const walking = S.live && S.mode,
      inspecting = !!S.inspection
    const scale =
      S.game && !showcase
        ? w < 810
          ? 56
          : 85
        : showcase
          ? Math.min(h * 0.74, w * 0.86, 560)
          : nowWorld
            ? 68
            : Math.round(
                Math.max(70, Math.min(w * 0.19, h * 0.19, 152)) *
                  (inspecting ? 0.78 : 1),
              )
    if (scale !== size) {
      size = scale
      button.style.width = button.style.height = size + 'px'
      renderer.setSize(
        Math.min(880, Math.ceil(size * [1, 1.3, 1.75, 2][q])),
        Math.min(880, Math.ceil(size * [1, 1.3, 1.75, 2][q])),
        false,
      )
    }
    let bank = 0,
      lift = 0
    if (nowWorld) {
      if (!world) S.islandScene.add(root)
      world = true
      canvas.hidden = true
      root.scale.setScalar(0.123)
      root.quaternion.copy(S.islandCamera.quaternion)
      lift = Math.min(1, vel.length() / 4)
      bank = Math.min(1, vel.x / 5)
    } else {
      if (root.parent !== scene) scene.add(root)
      root.scale.setScalar(1)
      const small = w < 690
      const dock =
        state.menu ||
        state.tour ||
        inspecting ||
        state.text ||
        location === 'map' ||
        location === 'island'
      const left = scale * 0.56 + (small ? 4 : 19),
        top = scale * 0.52 + (small ? 66 : 85)
      let x = left,
        y = dock ? top : walking ? h * 0.38 : h * 0.68
      if (!dock && followMode) {
        if (!S.live && location === 'core') y = h * 0.43
        if (state.guiding) y = h * 0.36
        if (location === 'book') y = h * 0.51
        if (!S.live && S.dock) {
          x = S.dock.x * w
          y = Math.max(top, S.dock.y * h)
        }
        if (S.live && !walking && state.watching) {
          x = w * 0.22
          y = h * 0.39
        }
        if (!reduce && !still) x += Math.sin(t * 0.82) * 6
      }
      if (
        state.guiding &&
        !showcase &&
        !state.menu &&
        !inspecting &&
        !state.tour
      ) {
        x = w * 0.18
        y = h * 0.33
      }
      if (showcase) {
        x = w * 0.5
        y = h * 0.5
      }
      if (S.game && !showcase && !state.menu) {
        x = scale * 0.54 + 5
        y = h * (w < 690 ? 0.254 : 0.39)
      }
      target.set(x, Math.min(y, h - scale * 0.55 - 60))
      if (
        !anchor.length() ||
        reduce ||
        showcase ||
        state.menu ||
        anchor.x > w
      ) {
        anchor.copy(target)
        speed.setScalar(0)
      }
      for (let i = 0; i < 4; i++) {
        const d = dt / 4
        speed.x += ((target.x - anchor.x) * 45 - speed.x * 11) * d
        speed.y += ((target.y - anchor.y) * 45 - speed.y * 11) * d
        anchor.addScaledVector(speed, d)
      }
      bank = T.MathUtils.clamp(speed.x / 210, -1, 1)
      lift = Math.min(1, speed.length() / 180)
      button.style.left = anchor.x + 'px'
      button.style.top = anchor.y + 'px'
      angle = showcase
        ? view
        : reduce
          ? 0.12
          : angle + (0.19 + gaze[0] * 0.23 - angle) * Math.min(1, dt * 7)
      root.rotation.set(showcase ? state.pitch : 0, angle, root.rotation.z)
    }
    if (world) root.position.y = 0
    model.pose(
      mood,
      t,
      gaze,
      bank,
      lift,
      location,
      reduce || still ? 0 : state.intensity,
      reduce || showcase ? 0 : dt,
    )
    if (world) {
      const hover = root.position.y
      root.position.copy(pos)
      root.position.y += hover * 0.123
    } else {
      sun.color.setHex(S.hour === 5 ? 0xaccdff : 0xffeed4)
      renderer.render(scene, camera)
    }
    button.dataset.flight = world
      ? 'following'
      : showcase
        ? 'portrait'
        : 'guide'
    if (S.debug && world)
      button.dataset.position = JSON.stringify(pos.toArray())
  }
  return {
    draw,
    detach,
    dispose() {
      detach()
      model?.dispose()
      renderer.dispose()
    },
  }
}
