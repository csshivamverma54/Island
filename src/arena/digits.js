// Decimate high resolution ink with a separable box filter. The 8x8
// training examples already encode area coverage and skip this step.
export function smoothInk(p, w) {
  let minX = w,
    minY = w,
    maxX = 0,
    maxY = 0
  for (let i = 0; i < p.length; i++)
    if (p[i] > 0.08) {
      const x = i % w,
        y = Math.floor(i / w)
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }
  const r = Math.round(Math.max(maxX - minX, maxY - minY) / 10)
  if (r < 1) return p
  const temp = new Float32Array(p.length),
    out = new Float32Array(p.length)
  for (let i = 0; i < p.length; i++) {
    const x = i % w
    for (let j = Math.max(-r, -x); j <= Math.min(r, w - 1 - x); j++)
      temp[i] += p[i + j] / (2 * r + 1)
  }
  for (let i = 0; i < p.length; i++)
    for (let j = -r; j <= r; j++) out[i] += (temp[i + j * w] || 0) / (2 * r + 1)
  return out
}
export function preprocess(p, w) {
  if (w > 8) p = smoothInk(p, w)
  let x0 = w,
    y0 = w,
    x1 = -1,
    y1 = -1
  for (let i = 0; i < p.length; i++)
    if (p[i] > 0.08) {
      let x = i % w,
        y = (i / w) | 0
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
    }
  if (x1 < 0) return null
  const size = Math.max(x1 - x0, y1 - y0) + 1
  const get = (x, y) => (x < 0 || x >= w || y < 0 || y >= w ? 0 : p[y * w + x])
  return Array.from({ length: 64 }, (_, k) => {
    const x = (x0 + x1) / 2 + (((k % 8) - 3.5) * size) / 8,
      y = (y0 + y1) / 2 + (((k >> 3) - 3.5) * size) / 8,
      i = Math.floor(x),
      j = Math.floor(y),
      a = x - i,
      b = y - j
    return (
      (1 - a) * ((1 - b) * get(i, j) + b * get(i, j + 1)) +
      a * ((1 - b) * get(i + 1, j) + b * get(i + 1, j + 1))
    )
  })
}
export function infer([a, b, c, d], x) {
  const dense = (x, w, bias) =>
    bias.map((v, j) => x.reduce((s, t, i) => s + t * w[i][j], v))
  const h = dense(x, a, c).map((v) => Math.max(0, v)),
    z = dense(h, b, d)
  const exp = z.map((v) => Math.exp(v - Math.max(...z))),
    sum = exp.reduce((s, v) => s + v)
  return { h, p: exp.map((v) => v / sum) }
}
export function adapt(model, x, target) {
  const { h, p } = infer(model, x)
  for (let j = 0; j < 10; j++) {
    const delta = 0.012 * ((j === target ? 1 : 0) - p[j])
    model[3][j] += delta
    h.forEach((v, i) => (model[1][i][j] += v * delta))
  }
}
