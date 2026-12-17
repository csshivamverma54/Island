import { circuit, evolve } from './motors'
self.onmessage = ({ data: { cfg, cars, generation, n } }) =>
  self.postMessage(evolve(circuit(cfg), cars, generation, n))
