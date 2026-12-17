# Underground AI Arena

The /arena site retains the island coordinates and buildings. /playground forwards to the hub and /playground?demo=0 opens the optional learning lab. See [list.ts](../src/arena/list.ts) for names, instructions and game slugs. The static build generates a direct index for each game. The router preserves the island engine and disposes the active room on navigation.

[hub.js](../src/arena/hub.js) builds the door arc, lit walkway, ventilation and floor switch. The room renderer handles focus, reduced motion and selection. Objects is the keyboard alternative. Selection starts a short focus and opening sequence before entering the game.

[play.js](../src/arena/play.js) loads only the active game. It owns a fixed 60 Hz simulation accumulator, held keys, pointer capture, the controls strip, the status line, pause, contextual cues, dialog focus and the local award book. The dialog remembers whether the game was paused. Engineering mode shows the active algorithm function from the running build, which can be minified. The snapshot reads the current simulation.

[stage.js](../src/arena/stage.js) owns lighting, perspective, geometry batching, a shared deck design, ground raycasts, touch zoom, resize and WebGL disposal. The ecosystem batches static scenery. Swarm parts use instancing. Reusable tile, car and creature objects survive restarts. The digit weights load on opening the scanner. Static assets use normal browser caching.

Q training and racing batches use separate module workers. Pending results wait while the game is paused. A submitted finite batch can finish in the worker while paused. Leaving terminates it. Hidden pages stop rendering and pause play until resumed. There is no background fleet of simulations.

Only keys with the `arena:` prefix belong to this release's game saves. The star menu clears them after confirmation. This leaves island, sound and companion preferences intact. A saved policy includes its maze. Driving genomes and best lap times use circuit geometry as part of the key. Digit teaching is memory only.

The main companion listens for gameplay events and uses a separate overlay away from the playing pieces. Its existing goggles appear in the workshop. The racing helmet and flag are joints on its rig. The training unit uses another instance with an amber cap. Sound uses the existing Web Audio bus and unlocks on a trusted gesture unless explicitly muted.
