# Implementation and scope

Read [design](DESTINATION_DESIGN.md), [island art direction](ISLAND_ART_DIRECTION.md), [visual verification](VISUAL_VERIFICATION.md) and [measurements](PERFORMANCE_REPORT.md).

- src/main.ts keeps the island engine resident while S.live is false. The route boundary selects SecondaryPageShell, honors local PDF downloads and dispatches same-room history state. It retains the existing controls' own camera restoration behavior.
- src/stations.js creates the DOM directory and focused record surface, recognizes demo query links and records inspection history. src/locations.js keys the environments. src/portfolio.js and src/records.js hold the copy and evidence. src/map.js draws the accessible atlas.
- src/world/room.js is dynamically imported. It manages a constrained perspective orbit, camera targets, nearest-surface ray picking, responsive resolution and weather, entry motion, annotations and cleanup. studio.js creates textured furniture and batches static geometry within object groups. office.js and exhibits.js arrange the scenes. instrument.js updates instanced plots from lab.js events. Input and simulated outputs remain local. src/sound.js mixes interior ambience using the existing opt-in Web Audio context.
- tools/windows.mjs generates local JPEG exterior plates from a separate capture browser. Only the capture session gets the camera override. Run with node tools/windows.mjs, then rebuild. The stored views are already included. No network asset services are needed.
- Use npm ci, npm run build and npm test. The root-relative directory indexes in dist also work with a static index server. See README.md for local preview. Do not include the user-supplied résumé in a public deployment without the owner's consent.

## Implemented and verified

Thirteen 3D rooms, lightweight map and recruiter view, object directory, inspection history, representative raycast interaction, keyboard and touch controls, seven local experiments, PDF transfer, form validation and draft preparation, primary island regression checks and static build. See the test report for coverage.

## Implemented but not fully verified

Adaptive resolution, all audio mixes, all camera trajectories, every individual hover target, native PDF viewer functions and combinations of interior weather and lighting need more testing on real devices. LinkedIn uses the owner's explicit chat handle. The PDF contains a different handle. Verify before release.

## Partially implemented

The original stylized mesh language is preserved. Several locations share furniture and structural modules. Some instruments, fingers and furnishings have simple silhouettes. Camera positions are constrained but do not solve arbitrary object collision. On small screens some objects require panning or the directory. Some labels can overlap in discovery mode. Short approach, lift and sliding door motions approximate entering a building. Not every object has mechanical animation. No continuous walk-through from outside to inside. The gallery is an exhibit arc, not a working elevator. The observatory uses the existing exterior dome and a ribbed interior with tracking telescope. The hand is illustrative. The data table uses synthetic observations. Cluster assignments change with the slider, without a particle physics simulation. The exterior is a cached projection with three lighting families per site and foreground geometry. Weather, tint, sun and rain change locally. The water, foliage and distant cloud layers in these captures do not simulate live exterior motion. Audio uses synthesized room tone, surf, rainfall and machinery. The original controls clear transient hover and framing when leaving the island. A full page reload creates a fresh world.

## Blocked or not implemented

No certificate scans, sales workbook, production inference weights, independent authentication service or mail delivery server were supplied. No fake submissions, certificate IDs or camera inference. The OS listed a Blender shortcut but its executable was missing. Furniture is generated at runtime. No new Blender bakes, ray-traced reflections, per-object dynamic ambient occlusion, KTX2 or Draco pipeline. No deployment or paid resources.
