# Arena performance

These are short render samples on the development host, Windows headless Chrome 159 at a 1280 × 720 viewport. The launcher permits SwiftShader. The test does not establish which GPU or driver was active. It measures submitted Three.js frames with requestAnimationFrame and performance.now after a warmup. Each sample spans about 1.85 seconds. Small deviations above the nominal cap are sampling effects.

| Scene | Preset | FPS | Last draw calls | Last triangles |
| --- | --- | ---: | ---: | ---: |
| Training | Low | 30.1 | 142 | 23,518 |
| Strategy | Low | 29.7 | 38 | 10,630 |
| Evolution at 12× | Low | 30.2 | 194 | 67,978 |
| Drawing | Low | 30.1 | 79 | 15,646 |
| Racing | Low | 29.7 | 106 | 15,952 |
| Swarm | Low | 30.2 | 37 | 20,326 |
| Training | High | 60.2 | 254 | 62,710 |
| Racing | High | 60.3 | 268 | 59,028 |

[Measurement log](arena/performance.json) · [Test procedure](../tests/arena.spec.js)

Low caps rendering near 30 Hz, disables shadows and antialiasing, uses a 0.88 maximum pixel ratio, limits swarm size to 56 and racing to 14 cars. High allows up to 1.3 pixel ratio and shadow maps. Adaptive changes resolution according to recent frame intervals. Simulation uses fixed 1/60 s steps with a bounded catch-up interval. Camera and room settings follow the current island preferences.

The largest production dependency is the Three.js chunk at about 748 kB before transfer compression. Vite reports a size warning. Workers and active game modules load independently. These measurements exclude video encoding and loading. They do not establish sustained performance, input latency or performance on physical phones. The original room performance archive remains in rooms-performance.json.
