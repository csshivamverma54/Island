import { featured } from '../catalog'
import { facts } from './knowledge'
const stop = (id, path, description) => {
  const item = facts.find((f) => f.id === id)
  return [path || item.path, description || item.answer]
}
export const tours = {
  'Quick recruiter': [
    stop('profile'),
    stop('featured'),
    stop('skills'),
    stop('experience'),
    stop('resume'),
    stop('contact'),
  ],
  'Complete island': [
    'profile',
    'projects',
    'featured',
    'research',
    'skills',
    'school',
    'experience',
    'arena',
    'contact',
    'resume',
  ].map((id) => stop(id)),
  Technical: [
    stop(
      'featured',
      '/featured?exhibit=2',
      featured.architecture.map((n) => n[0]).join(' → '),
    ),
    stop(
      'student-score-prediction',
      '/projects/student-score-prediction?demo=1',
    ),
    stop('neural'),
    stop('failure'),
    stop('research'),
  ],
  Research: [
    stop(
      'research',
      '/innovation/research',
      'Could an agent remember a mistake without treating it as a permanent rule? Pick a research note.',
    ),
    stop(
      'research',
      '/innovation/experiments',
      'Step through the illustrative memory trace. Notice when the agent retrieves its earlier mistake.',
    ),
    stop(
      'research',
      '/innovation/prototypes',
      'Toggle a barrier and try to find a route on the prototype bench.',
    ),
    stop('failure'),
    stop('publications'),
  ],
}
export function guide(navigate, refresh, origin) {
  let steps = [],
    start,
    at = 0,
    playing = false,
    timer
  function pause() {
    clearTimeout(timer)
    playing = false
  }
  function play() {
    pause()
    playing = true
    timer = setTimeout(() => {
      if (at + 1 < steps.length) step(1)
      else {
        pause()
        refresh()
      }
    }, 12500)
  }
  function step(delta) {
    at = Math.min(steps.length - 1, Math.max(at + delta, 0))
    if (playing) play()
    navigate(steps[at][0])
    refresh()
  }
  return {
    get active() {
      return !!steps.length
    },
    get playing() {
      return playing
    },
    get stop() {
      return steps[at]
    },
    get progress() {
      return at + 1 + ' / ' + steps.length
    },
    start(name, auto) {
      start = origin()
      steps = tours[name]
      at = 0
      playing = auto
      step(0)
    },
    step,
    pause,
    play,
    end(back) {
      pause()
      steps = []
      if (back) navigate(start)
      refresh()
    },
  }
}
