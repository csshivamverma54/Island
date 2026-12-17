const defaults = {
  enabled: true,
  visible: true,
  follow: true,
  intro: true,
  context: true,
  bubbles: true,
  voice: false,
  reduce: false,
  idle: true,
  auto: false,
  volume: 0.55,
  intensity: 0.82,
  duration: 7,
}
export function preferences() {
  const prefs = { ...defaults }
  try {
    const saved = JSON.parse(localStorage.getItem('mochi-v1') || '{}')
    for (const key in prefs)
      if (typeof saved[key] === typeof prefs[key]) prefs[key] = saved[key]
  } catch {}
  return prefs
}
export function stateMachine() {
  let since = performance.now(),
    priority = 0,
    until = 0,
    mood = 'normal',
    state = 'IDLE'
  function act(next, expression, duration = 1500, level = 2) {
    const now = performance.now()
    if (now < until && level < priority) return
    priority = level
    until = now + duration
    state = next
    mood = expression
  }
  return {
    act,
    wake() {
      since = performance.now()
    },
    read(time, idle, following, guiding, listening) {
      if (time < until) return { state, mood }
      const wait = idle ? (time - since) / 1000 : 0
      if (guiding) return { state: 'GUIDING', mood: 'proud' }
      if (wait > 90) return { state: 'SLEEPING', mood: 'sleeping' }
      if (wait > 45) return { state: 'SLEEPY', mood: 'sleepy' }
      if (listening) return { state: 'LISTENING', mood: 'curious' }
      if (wait > 15 && wait % 9 < 4)
        return { state: 'OBSERVING', mood: 'curious' }
      return { state: following ? 'FOLLOWING' : 'IDLE', mood: 'normal' }
    },
  }
}
export function narrator(prefs) {
  const synth = window.speechSynthesis
  let speech
  const stop = () => {
    if (speech) {
      synth?.cancel()
      speech = undefined
    }
  }
  return {
    stop,
    say(text, quiet = false) {
      stop()
      if (synth && prefs.voice && text) {
        speech = new SpeechSynthesisUtterance(text)
        speech.rate = quiet ? 0.85 : 1
        speech.volume = prefs.volume * (quiet ? 0.5 : 1)
        synth.speak(speech)
      }
    },
  }
}
