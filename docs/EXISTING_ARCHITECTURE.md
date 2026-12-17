# Existing architecture audit at 6a81dfc

## Snapshot

- The original bundle is a static, dependency-light Three.js scene. `scene.js` is bundled to `island.js` with esbuild.
- `index.html` owns the canvas, landmark buttons, a small header/footer, and one native `<dialog>`.
- `scene.js` creates the island procedurally from Three.js primitives, batches opaque meshes, and renders with a perspective camera and directional/hemisphere lights.
- `app.js` contains portfolio copy and two canvas demos (a fixed-weight neural forward pass and a synthetic regression plane).
- There are no framework, router, test, asset pipeline, or performance preset dependencies in the original project.

## Main limitations found

- Portfolio destinations are dialog states rather than URL-addressable pages.
- The scene is compact and stylized; it has no terrain streaming, collision system, audio, weather, time-of-day, or route-level loading.
- Rendering uses a single bundled JavaScript file and does not expose quality controls or a non-WebGL recruiter path.
- The original project intentionally uses procedural primitives and local fonts; there are no third-party model or texture licenses to track.

## Reusable functionality

- Genuine 360-degree orbit, vertical tilt, wheel/keyboard zoom, auto-rotation, fullscreen, reduced-motion handling, landmark projection, and responsive canvas sizing.
- Local-only portfolio content and browser-side math demos.
- Static hosting compatibility and no required backend.
