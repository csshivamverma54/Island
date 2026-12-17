# Arena release status

The starting point was commit 4230f25. The only change to geo.ts is the existing underground landmark name and route. Its integration digest changed accordingly. Terrain, buildings, movement, lighting, vegetation, weather, avatar code and the protected reference images are retained. The original fixed-view test passed for the front, rear and coast cameras. The largest reported mean pixel difference was below 0.001 on the test scale.

## Clean clone result

Git verified the self-contained history and a fresh clone at 61f9724. Node 22.17.1 installed the 30 locked packages using the offline host cache. The production build passed and the full 42-test suite passed in 3.9 minutes with one worker. Vite flagged a large renderer chunk. The subsequent evidence commit adds only documentation and two test recordings. The shipping production ZIP contains the same application build as the tested clone.

## Implemented and verified

- The Foundry uses an independent typed public list. The board, chamber steps, idea cabinet, investigation and route probe render in Chrome. The old research paths resolve to updated sections. No new publication is asserted.
- The six Arena pages load directly and through the hub. The former Playground alias and nine legacy examples remain available. Chrome exercised return navigation, pause, restart, technical snapshots and the local explorer award.
- Training includes worker batches, a real table, solvability checks, heat, policy evaluation, replay, saved maze and policy, and a synchronized race start. Six deterministic policies achieved 12 moves on the reference course after 300 episodes. All failed their initial greedy evaluation.
- Strategy includes three and four in a row, memory and search races. The expert small-board policy never lost in the enumerated test. Larger boards have a time budget.
- Habitat inheritance, costs, fitness, reproduction and limits passed automated checks. Digit inference, output updates, driver control, collision, improved fitness, ordered gates, lap replay, colony discovery, transport, neighbor lookup and evaporation have separate tests.
- Browser recordings and screenshots cover desktop and touch emulation. The sound test samples Web Audio downstream of the master gain, silences music and effects for isolation and checks first interaction, nonzero unclipped output, saved mute and enabling again. Listening confirmed intermittent birds with rolling surf outdoors and steady water in the Foundry. No system volume settings are changed.

## Implemented but unverified

The optional publication reader with an actual research PDF, every achievement condition through human play, a complete human championship win, and every possible combination of user-authored obstacles and settings have no end-to-end acceptance result. Browser recordings are samples.

## Partially implemented

- The industrial environment uses procedural meshes, shadows, an animated entrance, fans and doors. It shares a deck design between games and uses a compact screen scoreboard. The chamber renders authored diagram sequences. Only the three supplied studies have curated walkthroughs. The workbench includes one working prototype.
- The track editor shapes a continuous loop with four parameters. Cars compete as non-contact vehicles. The physical simulation and computational evolution are deliberately simplified. The drawing game covers only digits. Beat the AI relies on player judgment of legibility.
- Touch and orientation checks use Chrome emulation. The performance report covers short sessions. The 3D games require WebGL. The existing quick portfolio remains available without it.

## Blocked

No verified public research papers were supplied. The reader displays its empty state. No physical phone or calibrated speaker measurements were available.

## Not implemented

Freeform track painting, custom volumetric lighting, a rideable elevator, and full independent contemporary art assets for each chamber are outside the delivered subset. The existing island exterior was kept intact. There is no publication, online leaderboard, cloud training or server upload of drawings.

## Reproduction

Follow the [README](../README.md) with Chrome installed. Build before running tests. The Playwright suite uses the local production preview. Algorithm checks are in tests/algorithms.spec.js. Tests for object picking, keyboard access, historical links, PDF download, companion, static routes, settings and the protected island remain part of the suite. [Visual record](VISUAL_VERIFICATION.md) · [Performance](PERFORMANCE_REPORT.md) · [Checklist](ARENA_CHECKLIST.md)
