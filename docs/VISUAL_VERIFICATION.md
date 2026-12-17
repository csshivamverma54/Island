# Arena visual record

## Workshop and entrance

[Before island](arena/before-island.jpg) · [Before Foundry](arena/before-foundry.jpg) · [Before Playground](arena/before-playground.jpg)

[Workshop](arena/innovation.jpg) · [Pinned card](arena/research.jpg) · [Chamber playback](arena/experiments.jpg) · [Drawer](arena/ideas.jpg) · [Failure journal](arena/failures.jpg) · [Prototype](arena/prototypes.jpg) · [Entrance](arena/entrance.jpg) · [Six doors](arena/arena.jpg)

## Gameplay

| Scene | Desktop | Touch viewport |
| --- | --- | --- |
| Training | [Maze](arena/train-mochi.jpg), [heat](arena/heat.jpg), [race](arena/maze-race.jpg) | [390 × 844](arena/mobile-train-mochi.jpg) |
| Strategy | [Match](arena/match.jpg), [four](arena/strategy-1.jpg), [maze](arena/strategy-2.jpg), [memory](arena/strategy-3.jpg) | [Touch](arena/mobile-human-vs-ai.jpg) |
| Ecosystem | [Meadow](arena/evolution.jpg), [rocks](arena/low-evolution.jpg) | [Touch](arena/mobile-evolution.jpg) |
| Scanner | [Freehand input](arena/ink.jpg) | [Touch](arena/mobile-drawing.jpg) |
| Racing | [Track](arena/racing.jpg), [population](arena/population.jpg), [follow](arena/follow.jpg) | [Portrait](arena/mobile-racing.jpg), [landscape](arena/landscape.jpg) |
| Swarm | [Group](arena/swarm.jpg), [trails](arena/trails.jpg) | [Touch](arena/mobile-swarm.jpg) |

[Training on Low](arena/low-train-mochi.jpg) · [Training on High](arena/high-train-mochi.jpg)

The camera originally showed mostly the miniature's cap. Tilting the rig exposed its face. The next pass adjusted fog, short-screen camera distance, touch zoom and the control strip. A close view from the walking route shows the actual entrance while the distant landmark camera can see the adjacent waterfall. The scanner now filters ink before sampling and shows hidden-unit activations. The recorded freehand 1 was initially mistaken for 3. On the revised input the model ranked 1 first with only about 42% confidence.

Silent WebM excerpts capture the game canvas without HUD overlays. [Training](arena/train-mochi.webm) · [Drivers](arena/racing.webm) · [Flock](arena/swarm.webm). Run the arena browser tests with ARENA_SHOTS=1 to refresh evidence. Normal tests put disposable captures in test-results. The touch checks use browser emulation.

## Listening checks

[Island surf and birds](arena/surf.wav) · [Foundry waterfall and birds](arena/falls.wav)

These are short mono Web Audio captures from the fresh clone with music and effects disabled. No microphone input was used. Chrome returned approximately 0.033 and 0.031 RMS respectively. The recordings are downsampled test evidence. They are not sounds loaded by the site.

A separate first-person check moved from the southern shoreline at (5,72) to the waterfall bank at (−8,14) and back. The 650 Hz surf channel peaked at about 0.71, 0.21 and 0.71. The 1,700 Hz spray channel averaged 0.13, 0.40 and 0.13. Each location was sampled 34 times at 200 ms intervals after settling. These are gain values within the mix. They verify direction of change without claiming calibrated speaker loudness.
