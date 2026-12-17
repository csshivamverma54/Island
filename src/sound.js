export function audio(S) {
  let ctx,
    master,
    channels = {},
    on = false,
    last = 0
  let muted = false
  try {
    muted = localStorage.getItem('island-sound') === 'off'
  } catch {}
  const outdoor = () =>
    S.live ||
    ['foundry', 'core', 'pavilion', 'signal', 'career', 'book'].includes(
      S.indoor,
    )
  function syncButtons() {
    document.querySelectorAll('[data-ambience]').forEach((b) => {
      b.textContent = on ? 'Sound on' : 'Sound off'
      b.setAttribute('aria-pressed', String(on))
      b.setAttribute('aria-label', on ? 'Mute sound' : 'Enable sound')
    })
  }
  function voice(f, type, volume) {
    let o = ctx.createOscillator(),
      g = ctx.createGain()
    o.type = type
    o.frequency.value = f
    g.gain.value = volume
    o.connect(g).connect(master)
    o.start()
    return { o, g }
  }
  function noise(freq, pan = false) {
    let b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
      data = b.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    let n = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      g = ctx.createGain()
    n.buffer = b
    n.loop = true
    filter.frequency.value = freq
    g.gain.value = 0
    n.connect(filter).connect(g)
    if (pan) {
      channels.pan = ctx.createStereoPanner()
      g.connect(channels.pan).connect(master)
    } else g.connect(master)
    n.start()
    return g
  }
  function update() {
    syncButtons()
    if (!ctx) return
    let t = ctx.currentTime,
      p = S.eye || { x: 0, z: 0, y: 0 }
    const fade = (g, v) => (g.gain ?? g).setTargetAtTime(v, t, 0.15)
    fade(master, on ? S.master : 0)
    let d = Math.hypot(p.x + 15, p.z - 11, p.y - 4),
      e = S.environment
    const [surf, water, fan, hz] = {
      core: [0.066, 0.02, 0.008, 74],
      lab: [0.035, 0, 0.048, 41],
      hand: [0.03, 0, 0.021, 88],
      foundry: [0.19, 0.68, 0.012, 52],
      pavilion: [0.42, 0.07, 0.013, 63],
      arena: [0, 0, 0.045, 48],
      score: [0.03, 0.13, 0.009, 68],
      book: [0.063, 0.025, 0.002, 49],
      chip: [0.023, 0, 0.054, 66],
      mission: [0.02, 0.01, 0.012, 48],
      model: [0, 0, 0.07, 39],
      signal: [0.31, 0.065, 0.02, 84],
      career: [0.22, 0.01, 0.028, 57],
    }[S.indoor] || [0.05, 0.012, 0.013, 55]
    const high = S.live && S.mode === 0
    const shore = Math.abs(Math.hypot(p.x / 89, p.z / 73) - 1) * 78
    const swell =
      0.5 + 0.34 * Math.sin(t * 0.93) + 0.16 * Math.sin(t * 1.86 - 0.8)
    const waves = S.live
      ? high
        ? 0.63
        : 0.16 + 0.84 / (1 + shore * 0.11)
      : surf
    const cascade = S.live
      ? high
        ? 0.36
        : 0.07 + 1.26 / (1 + d * 0.095)
      : water
    fade(channels.water, e * cascade * (0.89 + 0.06 * Math.sin(t * 2.7)))
    fade(channels.falls, e * cascade * 0.74)
    fade(
      channels.pan.pan,
      high
        ? -0.22
        : S.live
          ? Math.max(
              -0.8,
              Math.min(
                0.8,
                ((-15 - p.x) * Math.cos(S.position[2]) +
                  (11 - p.z) * Math.sin(S.position[2])) /
                  Math.max(1, d),
              ),
            )
          : -0.19,
    )
    fade(channels.surf, e * waves * (0.26 + 1.05 * swell))
    fade(channels.foam, e * waves * (0.06 + 0.36 * swell * swell))
    if (outdoor() && on && S.hour !== 5 && t > channels.chirp) {
      channels.chirp = t + 3 + Math.random() * 4
      const base = 1640 + Math.random() * 630
      const song =
        Math.random() < 0.5 ? [1, 1.27, 1.16, 0.98] : [1.22, 0.96, 1.1]
      const pan = ctx.createStereoPanner()
      pan.pan.value = Math.random() * 1.5 - 0.75
      pan.connect(master)
      song.forEach((r, j) => {
        const { o, g } = voice(base * r, 'sine', 0),
          at = t + 0.04 + j * 0.205
        g.disconnect()
        g.connect(pan)
        o.frequency.setValueAtTime(base * r, at)
        o.frequency.exponentialRampToValueAtTime(base * r * 1.29, at + 0.06)
        o.frequency.exponentialRampToValueAtTime(base * r * 0.91, at + 0.16)
        g.gain.setValueAtTime(0.00001, at)
        g.gain.linearRampToValueAtTime(
          0.084 * e * (S.live ? 1 : 0.68),
          at + 0.018,
        )
        g.gain.linearRampToValueAtTime(0, at + 0.165)
        o.stop(at + 0.18)
      })
    }
    fade(
      channels.wind,
      e * (S.live ? 0.12 + 0.065 * Math.sin(t * 0.54) : 0.035),
    )
    fade(channels.rain, S.weather === 3 ? e * (S.live ? 0.31 : 0.073) : 0)
    channels.notes.forEach(({ g }, i) =>
      fade(g, S.music * (0.035 + 0.024 * Math.sin(t * 0.31 + i * 2))),
    )
    if (!S.live) fade(channels.motor.o.frequency, hz)
    fade(channels.motor.g, S.live ? 0 : e * fan)
    if (S.live && S.mode && p.distanceTo && last && p.distanceTo(last) > 0.6)
      tone(102, 0.12 * e, 0.09)
    if (p.clone) last = p.clone()
  }
  function tone(f, v, len) {
    let { o, g } = voice(f, 'sine', v)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + len)
    o.stop(ctx.currentTime + len)
  }
  return {
    get on() {
      return on
    },
    unlock() {
      if (!muted && !on) this.toggle(false)
      else if (on && ctx.state !== 'running') ctx.resume()
    },
    cue(f = 440) {
      if (on && S.effects > 0) tone(f, 0.12 * S.effects, 0.2)
    },
    toggle(explicit = true) {
      if (!window.AudioContext) return
      if (!ctx) {
        ctx = new AudioContext()
        master = ctx.createGain()
        master.gain.value = 0
        master.connect(ctx.destination)
        channels.chirp = 0.22
        channels.surf = noise(650)
        channels.foam = noise(3760)
        channels.falls = noise(345)
        channels.water = noise(1700, true)
        channels.wind = noise(390)
        channels.rain = noise(4800)
        channels.notes = [146.83, 220, 277.18, 329.63].map((f) =>
          voice(f, 'sine', 0),
        )
        channels.motor = voice(55, 'triangle', 0)
        setInterval(() => {
          if (on) update()
        }, 180)
      }
      on = !on
      muted = !on
      if (explicit)
        try {
          localStorage.setItem('island-sound', on ? 'on' : 'off')
        } catch {}
      if (on) {
        ctx.resume()
        channels.chirp = ctx.currentTime + 0.28
      }
      syncButtons()
      update()
      if (!on) ctx.suspend()
    },
    update,
    click() {
      if (on) tone(690, 0.07 * S.effects, 0.12)
    },
  }
}
