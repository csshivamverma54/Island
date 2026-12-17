# Algorithms and evidence

| Game | Inputs and decisions | Checks |
| --- | --- | --- |
| [Training](../src/arena/learning.js) | Tile plus checkpoint and energy bits. Four legal action attempts. A collision costs 5, travel costs 1, hazards cost 10, the first pickup or checkpoint pays 6 and the active goal pays 100. | Six reproducible starts, greedy evaluation before and after 300 episodes, comparison against BFS and A*. |
| [Strategy](../src/arena/search.js) | Iterative deepening negamax and alpha-beta pruning, center-first moves. Larger boards have a periodically checked time budget. Memory uses a map of 2, 5, 9 or 16 exposed cards. The maze opponent uses BFS or A*. | Full expert three-in-a-row policy against every first-player sequence. Win, block, gravity, terminal and memory cases. |
| [Habitat](../src/arena/genetics.js) | Six bounded genes govern speed, sight, size, efficiency, turning and seeking. Fitness combines 9 per food, 0.43 per second survived and 0.1 per remaining energy. The elite survives, other offspring mix genes and mutate. Heat increases the cost of speed. | Inheritance, mutation, cost, fitness, generation and population bound. |
| [Drawing](../src/arena/digits.js) | Centered ink coverage passes through a learned 64 × 48 × 10 dense model. Softmax uses a shifted maximum for numerical stability. Local correction updates the output weights and bias. | Labeled fixture inference, centering, blank input, correction and independent evaluation of the exported model. |
| [Racing](../src/arena/motors.js) | Five rays, speed, direction relative to the tangent and target, and lateral displacement feed three tanh units. The genome has 30 values. A brake can only reduce speed. Off-track, stalled and expired drivers retire. | Control response, ordered gates, collision, inactivity, reproduction, fitness increase and a full lap. |
| [Colony](../src/arena/colony.js) | A cell index narrows local queries. Boids steer using local position and heading. Random trail choices favor reinforced cells. Loaded foragers deposit scent on their return. Team mode relays calls and requires two units at a resource. | Neighborhood, obstacle exclusion, decay, discovery, capped population and a paired delivery. |

## Training details

The update is `Q(s,a) += 0.35 × (reward + 0.96 × max Q(next) − Q(s,a))`. The terminal future value is zero. The step cap of four times the number of cells truncates the episode. Epsilon starts at 1 and decays by a factor of 0.985 to a floor of 0.025. The test policy always uses greedy actions. The benchmark never supplies a training action.

## Racing details

The editor deforms a scaled circular annulus with a continuous vertical displacement. Inverse displacement gives a radial bounds test and an angular coordinate. Sixteen checkpoint angles are generated in order. Signed, unwrapped angular progress means reversing does not generate new checkpoints. Fitness adds 10 per gate, up to 100 for peak forward progress and, for finishers, 100 plus unused seconds. The best two survive. Mixed parents come from the leading group and each gene can mutate. The controller computes actions each physics tick. Cars are non-contact competitors.

## Scope

These are small interactive computational models. They are unsuitable for inferring biological or physical laws. Scores compare runs within each game. Run `npm test -- tests/algorithms.spec.js` after building to reproduce the algorithm checks.
