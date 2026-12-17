# Graphics
Build an indexed terrain grid, layered ocean and sky, then instance vegetation and batch architecture. Use cached directional shadows, hemisphere and environment fill, photographic surface detail and filmic tone mapping. Keep the directory available during loading.

The grid spans 256 metres with 320 subdivisions per side. src/geo.ts defines an irregular coast, ridge fields, graded walkways, raised sites and the river cut. Player height uses the same field with a separate deck profile. Vegetation excludes roads and buildings. Distance and graphics quality select between two Blender palm meshes and gate extra leaf geometry.

The water shader uses a nonuniform ocean mesh with three wave components. A sampled terrain texture controls foam and shelf depth. Surface gradients perturb sky reflections. The river is a second mesh with moving shader noise and spray particles. The HDR sky provides environment fill and drives the procedural cloud layer. The shader is an approximation. It has no reflection pass for boats or buildings.

Each station is loaded on demand, disposing of its canvas, observer, WebGL resources and animation loop when leaving. Main world geometry stays resident to preserve position. Quick Portfolio can cold-start independently. Debug mode via /island?debug=1 exposes camera test helpers and renderer counters used by Playwright.

Quality uses device pixel ratio ceilings of 0.68, 0.93, 1.35 and 2.0 and shadow maps from 512 to 4096. Adaptive starts at Low on narrow screens and Medium elsewhere. Every four seconds it steps down below 27 fps or up above 54 fps. These are application frame timings. Cached shadows are refreshed on lighting and quality changes.
