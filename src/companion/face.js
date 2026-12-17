import { CanvasTexture, SRGBColorSpace } from 'three'
// Height, curvature, gaze, left/right asymmetry, blush, sparkle.
export const expressions = {
  normal: [1, 0, 0, 0, 0, 0, 0],
  happy: [0.18, -0.74, 0, 0, 0, 0.68, 0],
  wave: [0.22, -0.65, 0, 0, 0, 0.59, 0],
  goodbye: [0.19, -0.7, 0, 0, 0, 0.45, 0],
  excited: [1.22, 0, 0, 0.05, 0, 0.46, 1],
  curious: [1.08, 0, 0.15, 0, 0.13, 0, 0],
  thinking: [0.79, 0, -0.42, -0.42, 0, 0, 0],
  confused: [0.86, 0, -0.2, 0, 0.35, 0, 0],
  sleepy: [0.45, 0.11, 0, 0.14, 0, 0, 0],
  sleeping: [0.112, 0.48, 0, 0.18, 0, 0, 0],
  surprised: [1.26, 0, 0, 0, 0, 0, 0],
  proud: [0.25, -0.48, 0, -0.06, 0, 0.21, 0],
  shy: [0.61, 0, 0.53, 0.17, 0, 1, 0],
  focused: [0.75, 0, 0.29, 0, 0, 0, 0],
}
export function face(q) {
  const surface = document.createElement('canvas')
  surface.width = q >= 2 ? 512 : 256
  surface.height = surface.width * 0.6875
  const c = surface.getContext('2d')
  c.scale(surface.width / 512, surface.width / 512)
  const texture = new CanvasTexture(surface)
  texture.colorSpace = SRGBColorSpace
  let current = [...expressions.sleeping],
    last = '',
    blinkAt = 2.6
  const eyes = [
    { x: 154, y: 166 },
    { x: 358, y: 166 },
  ]
  const bg = c.createLinearGradient(0, 0, 65, 352)
  bg.addColorStop(0, '#2c5266')
  bg.addColorStop(0.47, '#081625')
  bg.addColorStop(1, '#0e2c3a')
  function oval(x, y, w, h, color) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, 7)
    c.fill()
  }
  function update(mood, t, [dx, dy], f) {
    current = current.map((v, i) => v + (expressions[mood][i] - v) * f)
    const [h, b, x, y, offset, blush, star] = current
    if (t > blinkAt + 0.28) blinkAt = t + 2.6 + 1.54 * Math.abs(Math.cos(t * 4))
    const blink = (i) => Math.max(0, 1 - Math.abs(t - blinkAt - 0.024 * i) * 9)
    const key = [
      ...current,
      dx,
      dy,
      blink(0),
      blink(1),
      star > 0.1 ? Math.sin(t * 5) : 0,
    ]
      .map((v) => Math.round(v * 36))
      .join()
    if (key === last) return
    last = key
    c.fillStyle = bg
    c.fillRect(0, 0, 512, 352)
    c.save()
    c.rotate(-0.18)
    oval(145, 72, 130, 31, '#d4faff15')
    oval(171, 54, 72, 8, '#d4faff30')
    c.restore()
    for (const [i, eye] of eyes.entries()) {
      const s = i * 2 - 1,
        u = eye.x + x * 41 + dx * 25,
        v = eye.y + y * 58 - dy * 26
      const height = Math.max(6, (h + s * offset) * 56 * (1 - blink(i)))
      c.shadowBlur = q ? 12 : 0
      c.shadowColor = '#38dcd9'
      c.lineCap = 'round'
      c.strokeStyle = '#57fff0'
      c.lineWidth = Math.min(height * 2, 18)
      if (Math.abs(b) > 0.08) {
        c.beginPath()
        c.moveTo(u - 33, v - b * 20)
        c.quadraticCurveTo(u, v + 64 * b, u + 33, v - 20 * b)
        c.stroke()
      } else {
        oval(u, v, Math.min(37, 22 + height * 0.27), height, '#57fff0')
        if (height > 21) oval(u - 8, v - height * 0.53, 10, 10, '#daffff')
        if (star > 0.2) {
          c.save()
          c.translate(u + 25, v - 39)
          c.rotate(t)
          oval(0, 0, 5, 25 * star, 'white')
          oval(0, 0, 25 * star, 5, 'white')
          c.restore()
        }
      }
      c.shadowBlur = 0
      oval(256 + s * 148, 230, 25, 9, 'rgba(255,142,120,' + blush + ')')
    }
    c.lineWidth = 9
    c.beginPath()
    c.moveTo(238, 221)
    c.quadraticCurveTo(256, 221 + blush * 24 + 5, 274, 221)
    c.stroke()
    texture.needsUpdate = true
  }
  return { texture, update }
}
