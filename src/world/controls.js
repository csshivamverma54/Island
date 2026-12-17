import * as T from 'three'
import { V, kit } from './campus'
import {
  sites,
  ground,
  base,
  doors,
  blocked,
  sin,
  cos,
  hypot,
  clamp,
  smooth,
  PI,
} from '../geo'
export function controls(canvas, cam, buildings, land, S, go, hint, scene) {
  let a = 0.045,
    b = 0.216,
    r = 218,
    ta = a,
    tb = b,
    tr = r,
    spin = false,
    drag,
    points = new Map(),
    pinch,
    keys = {},
    ray = new T.Raycaster(),
    hover = -1,
    focus = -1,
    travel = 0,
    intro = S.intro ? 0 : 9
  let player = new T.Group()
  scene.add(player)
  let { box, cyl, mesh } = kit(player)
  cyl(0, 1.09, 0, 0.24, 0.61, 0xd97024, 0.174)
  mesh(new T.SphereGeometry(0.176, 20, 14), 0x995c3c, 0, 1.58, 0)
  cyl(0, 1.73, 0, 0.13, 0.13, 0x263844, 0.19)
  box(0, 1.14, 0.2, 0.34, 0.43, 0.18, 0x1b4141)
  box(0, 1.06, 0.31, 0.27, 0.17, 0.05, 0x995931)
  box(0, 1.26, 0.3, 0.21, 0.032, 0.04, 0xf1cb82)
  for (let k of [-1, 1]) {
    box(k * 0.145, 1.16, -0.15, 0.05, 0.43, 0.08, 0x253437)
    mesh(new T.SphereGeometry(0.05, 10, 8), 0x965432, k * 0.162, 1.58, 0)
  }
  box(0, 1.69, -0.145, 0.32, 0.03, 0.26, 0x1e3737)
  cyl(0, 1.38, 0, 0.14, 0.12, 0x0e3e48, 0.21)
  let limbs = [-1, 1, -1, 1].map((k, i) => {
    let p = new T.Group()
    p.position.set(k * (i < 2 ? 0.11 : 0.255), i < 2 ? 0.84 : 1.34, 0)
    player.add(p)
    cyl(
      0,
      i < 2 ? -0.38 : -0.29,
      0,
      i < 2 ? 0.107 : 0.082,
      i < 2 ? 0.76 : 0.58,
      i < 2 ? 0x20354a : 0xcc6327,
      0.073,
      p,
    )
    box(
      0,
      i < 2 ? -0.77 : -0.59,
      -0.045,
      0.148,
      0.14,
      i < 2 ? 0.29 : 0.14,
      i < 2 ? 0x162026 : 0xad6949,
      p,
    )
    return p
  })
  let x = 5,
    z = 68,
    y = ground(x, z),
    vy = 0,
    yaw = 0,
    pitch = -0.08,
    walk = 0,
    near = -1,
    joystick = [0, 0],
    mode = 0
  function reset(i = -1) {
    ;[x, z] = i < 0 ? [5, 68] : doors[i]
    y = ground(x, z)
    vy = 0
    yaw = 0
    pitch = -0.08
  }
  function skip() {
    let playing = S.intro
    intro = 9
    S.intro = false
    sessionStorage.setItem('intro', '1')
    if (playing) S.finished()
  }
  function hit(e) {
    ray.setFromCamera(
      new T.Vector2(
        (e.clientX / innerWidth) * 2 - 1,
        1 - (e.clientY / innerHeight) * 2,
      ),
      cam,
    )
    let m = ray.intersectObjects([...buildings, land], true)[0]?.object
    while (m && m.parent !== scene) m = m.parent
    return buildings.indexOf(m)
  }
  let framed = -1,
    weight = 0
  function frame(i) {
    framed = i
    focus = -1
    spin = false
    hint(i)
  }
  function select(i) {
    if (i < 0 || focus >= 0) return
    skip()
    focus = i
    if (i === 2 && !S.reduce && !sessionStorage.getItem('pavilion-intro')) {
      const skipButton = document.createElement('button')
      skipButton.id = 'skip-flight'
      skipButton.textContent = 'Skip entrance'
      skipButton.onclick = finish
      document.getElementById('ui').append(skipButton)
    }
    travel = i === 2 && sessionStorage.getItem('pavilion-intro') ? 1.6 : 0
    spin = false
    document.exitPointerLock?.()
  }
  function finish() {
    if (focus >= 0) travel = 2
  }
  function rotate(dx, dy) {
    if (dx || dy) framed = -1
    if (mode) {
      yaw += dx * 0.004 * S.sensitivity
      pitch = clamp(pitch - dy * 0.004 * S.sensitivity, -1.1, 1.1)
    } else {
      ta -= dx * 0.006
      tb = clamp(tb + dy * 0.005, 0.1, 1.55)
    }
  }
  canvas.onpointerdown = (e) => {
    if (!S.live) return
    skip()
    spin = false
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId, [e.clientX, e.clientY])
    drag = [e.clientX, e.clientY, 0]
    if (points.size === 2) {
      pinch = distance()
      drag = null
    }
  }
  function distance() {
    let [[a, b], [c, d]] = [...points.values()]
    return hypot(a - c, b - d)
  }
  canvas.onpointermove = (e) => {
    if (!S.live) return
    if (document.pointerLockElement) {
      rotate(e.movementX, e.movementY)
      return
    }
    if (points.has(e.pointerId)) points.set(e.pointerId, [e.clientX, e.clientY])
    if (points.size === 2) {
      let d = distance()
      tr = clamp((tr * pinch) / d, 72, 380)
      pinch = d
      return
    }
    if (drag) {
      let dx = e.clientX - drag[0],
        dy = e.clientY - drag[1]
      rotate(dx, dy)
      drag = [e.clientX, e.clientY, drag[2] + hypot(dx, dy)]
    } else if (!mode) {
      hover = hit(e)
      canvas.style.cursor = hover < 0 ? 'grab' : 'pointer'
      hint(hover)
    }
  }
  canvas.onpointerup = (e) => {
    if (drag && drag[2] < 6) {
      if (mode) {
        if (near >= 0) select(near)
      } else select(hit(e))
    }
    points.delete(e.pointerId)
    drag = null
  }
  canvas.onpointercancel = () => {
    drag = null
    points.clear()
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    framed = -1
    skip()
    tr = clamp(tr * Math.exp(e.deltaY * 0.001), 72, 380)
  }
  canvas.ondblclick = (e) => {
    if (!mode && !S.reduce) frame(focus >= 0 ? focus : hit(e))
  }
  window.addEventListener('keydown', (e) => {
    if (!S.live || e.target.closest('button,input,select,a')) return
    if (e.code === 'Space' && focus >= 0) {
      finish()
      return
    }
    keys[e.code] = true
    if (e.code === 'KeyE' && mode) select(near)
    if (e.code === 'Space' && mode) {
      e.preventDefault()
      if (y <= ground(x, z) + 0.03) vy = 6
    }
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      skip()
      rotate(
        { ArrowLeft: -30, ArrowRight: 30 }[e.key] || 0,
        { ArrowUp: 22, ArrowDown: -22 }[e.key] || 0,
      )
    }
    if (e.key === '+' || e.key === '-')
      tr = clamp(tr * (e.key === '+' ? 0.86 : 1.15), 72, 380)
  })
  window.addEventListener('keyup', (e) => delete keys[e.code])
  window.addEventListener('blur', () => (keys = {}))
  function step(dt) {
    if (!S.intro) intro = 9
    if (S.intro) {
      intro += dt
      if (intro >= 8 || S.reduce) {
        skip()
      }
    }
    let k = S.reduce ? 1 : 1 - Math.exp(-dt * 8)
    if (spin && !S.reduce) ta += dt * 0.12
    a += (ta - a) * k
    b += (tb - b) * k
    r += (tr - r) * k
    let target = new V(0, 17, 0),
      eye = new V()
    player.visible = mode === 1
    if (mode) {
      let forward = +!!keys.KeyW - !!keys.KeyS - joystick[1],
        side = +!!keys.KeyD - !!keys.KeyA + joystick[0]
      let speed =
        ((keys.ShiftLeft ? 10 : 5) * dt) / Math.max(1, hypot(forward, side))
      let dx = (sin(yaw) * forward + cos(yaw) * side) * speed,
        dz = (-cos(yaw) * forward + sin(yaw) * side) * speed
      function valid(u, v) {
        return !blocked(u, v) && ground(u, v) - y < 0.46 + hypot(dx, dz) * 1.16
      }
      if (valid(x + dx, z)) x += dx
      if (valid(x, z + dz)) z += dz
      vy -= dt * 17
      y += dt * vy
      if (y <= ground(x, z)) {
        y = ground(x, z)
        vy = 0
      }
      player.position.set(x, y + 0.024 * sin(walk * 2), z)
      player.rotation.y = -yaw - Math.atan2(side, forward || 0.0001)
      walk += hypot(dx, dz) * 2.3
      limbs.forEach(
        (o, i) =>
          (o.rotation.x +=
            ((i === 0 || i === 3 ? 1 : -1) *
              (vy > 0
                ? 0.68
                : forward || side
                  ? 0.64 * sin(walk)
                  : 0.03 * sin(walk)) -
              o.rotation.x) *
            k),
      )
      target.set(x, y + 1.64, z)
      let dir = new V(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch))
      if (mode === 2) {
        eye.copy(target)
        target.add(dir)
      } else {
        eye.copy(target)
        for (let d = 0.24; d < 5; d += 0.24) {
          let test = target.clone().addScaledVector(dir, -d)
          test.y += d * 0.33
          if (
            test.y < ground(test.x, test.z) + 0.28 ||
            sites.some(
              (s) =>
                hypot(test.x - s.x, test.z - s.z) < s.r + 0.1 && test.y > s.y,
            )
          )
            break
          eye.copy(test)
        }
        if (eye.distanceTo(target) < 0.85) {
          eye.copy(target)
          target.add(dir)
          player.visible = false
        }
      }
      let index = sites.findIndex(
        (s) => hypot(x - s.x, z - s.z) < s.r + 5 && Math.abs(y - s.y) < 5,
      )
      if (near !== index) {
        near = index
        hint(near)
      }
    } else {
      let dist = r * Math.max(1, 1.23 / cam.aspect)
      eye.set(
        dist * sin(a) * cos(b),
        17 + dist * sin(b),
        dist * cos(a) * cos(b),
      )
      if (intro < 8) {
        let curve = new T.CatmullRomCurve3([
          new V(-98, 22, 313),
          new V(-65, 21, 129),
          new V(-19, 30, 63),
          new V(26, 39, 53),
          eye.clone(),
        ])
        eye.copy(curve.getPoint(smooth(0, 8, intro)))
        target.x -= 14 * sin((intro * PI) / 8)
      }
    }
    if (framed >= 0 && !mode) {
      const site = sites[framed]
      weight += (1 - weight) * k
      const height = [6, 6, 4, 5, 5, 3, 12, 11, 2, 1][framed]
      target.lerp(new V(site.x, site.y + height, site.z), weight)
      const distance = Math.max(26, site.r * 3.3) * Math.max(1, 1 / cam.aspect)
      eye.lerp(
        new V(
          site.x - distance * 0.57,
          site.y + height + distance * 0.34,
          site.z + distance * 0.8,
        ),
        weight,
      )
    } else weight = 0
    if (focus >= 0) {
      travel += dt
      let h = sites[focus],
        k = smooth(0, 1.4, travel)
      let end = new V(h.x, h.y + 5, h.z + h.r + 3)
      eye.lerp(end, k)
      eye.y += sin(k * PI) * 39
      eye.y = Math.max(eye.y, ground(eye.x, eye.z) + 2)
      target.lerp(new V(h.x, h.y + 3, h.z), k)
      if (travel > 1.55 || S.reduce) {
        let route = h.path
        focus = -1
        hover = -1
        go(route)
      }
    }
    if (!mode) eye.y = Math.max(eye.y, ground(eye.x, eye.z) + 4)
    cam.position.copy(eye)
    cam.lookAt(target)
    S.position = [x, z, mode ? yaw : -a]
    S.eye = eye
  }
  return {
    step,
    finish,
    frame,
    skip,
    select,
    get selected() {
      return focus >= 0 ? focus : hover
    },
    get open() {
      return focus < 0 ? 0 : smooth(0.44, 1.28, travel)
    },
    setMode(m, i) {
      framed = -1
      mode = m
      keys = {}
      joystick = [0, 0]
      hover = near = -1
      spin = false
      skip()
      if (i !== undefined) reset(i)
      hint(-1)
    },
    orbit(angle, tilt, range) {
      a = ta = angle
      b = tb = tilt
      r = tr = range
    },
    walkTo(u, v, angle, tilt) {
      x = u
      z = v
      y = ground(x, z)
      yaw = angle
      pitch = tilt
    },
    stick(u, v) {
      joystick = [u, v]
    },
    jump() {
      if (y <= ground(x, z) + 0.03) vy = 6
    },
    reset,
    toggle() {
      framed = -1
      return (spin = !spin)
    },
    clear() {
      keys = {}
      drag = null
      points.clear()
      joystick = [0, 0]
      framed = focus = hover = near = -1
    },
  }
}
