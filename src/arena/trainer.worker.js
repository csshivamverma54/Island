import { Learner, seeded } from './learning'
onmessage = ({ data: { m, save, count, token } }) => {
  const agent = new Learner(m, seeded(775 + save.episode), save)
  for (let i = 0; i < count; i++) {
    agent.begin()
    while (!agent.done) agent.tick()
  }
  postMessage({ state: agent.snapshot(), path: agent.replay, token })
}
