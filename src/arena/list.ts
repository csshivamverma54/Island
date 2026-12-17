export const games = [
  [
    'train-mochi',
    'Train Your Own Mochi',
    'Teach a little robot to navigate a maze.',
    '#ffc060',
  ],
  [
    'human-vs-ai',
    'Human vs AI',
    'Challenge a search or memory opponent.',
    '#66c5ff',
  ],
  [
    'evolution',
    'Evolution Simulator',
    'Shape an ecosystem and follow inherited traits.',
    '#afe489',
  ],
  [
    'drawing',
    'AI Drawing Challenge',
    'Draw digits and test a trained network.',
    '#fa9976',
  ],
  [
    'racing',
    'AI Racing Championship',
    'Evolve drivers and race their best lap.',
    '#ff7459',
  ],
  [
    'swarm',
    'Swarm Intelligence',
    'Guide a colony with local signals.',
    '#77e4d6',
  ],
]
export const gameRoutes = games.map((g) => 'arena/' + g[0])
