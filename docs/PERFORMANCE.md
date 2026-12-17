# Performance and visual checks

Run `npm run build` and `npm test` to regenerate timing.json and views. The timing test uses headless Chrome on Windows at a 1280 × 720 viewport and a pixel ratio of 0.68 for Low. It counts animation frame callbacks over at least 3.8 seconds after startup in the stationary golden-hour overview. See timing.json for exact values, GPU, triangle count and draw calls.

The Radeon 760M run averaged approximately 60 callbacks per second. This measures browser scheduling in a short stationary view. It does not establish sustained GPU throughput, cold-load speed, thermal behavior or a minimum frame rate during walking. No separate low-end laptop or mobile GPU was measured.

The entire static directory is under 5 MB before HTTP compression. Most of this is the three JPEG textures, HDR sky and four GLBs. The Vite build warns about a shared Three.js chunk above 500 kB minified. The recruiter page avoids that download entirely.

Inspect the images under views for composition at each tested size. The browser tests also check for horizontal overflow. Rendering and audio limitations are recorded in STATUS.md.
