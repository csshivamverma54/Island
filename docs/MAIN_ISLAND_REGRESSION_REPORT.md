# Main island preservation

Captured the existing island before replacing the rejected destination UI. See [protected manifest](preservation/protected.json) for file names and hashes. Normalized line endings only. The approved island modules, geometry, settings defaults, assets, HTML and HUD CSS retain their source values. The router and indoor branches of the audio mixer are integration points outside that manifest.

In the production test run, all protected file hashes matched. tests/preserve.spec.js compares RGBA buffers for three fixed 1280×720 Chrome captures, with motion disabled and HUD hidden. The acceptance bound is a mean absolute channel difference below 1 on the 0–255 scale.

| Camera | Before | After | Mean channel difference |
|---|---|---|---|
| Front | [Before](preservation/front-before.png) | [After](preservation/front-after.png) | 0 |
| Rear | [Before](preservation/rear-before.png) | [After](preservation/rear-after.png) | 0 |
| Coast | [Before](preservation/coast-before.png) | [After](preservation/coast-after.png) | 0.000000543 |

No visible regression in these views. This is a sample, not an exhaustive comparison of all interaction states. npm test compares to the saved baselines. Only set ISLAND_RECORD=1 to deliberately establish a new baseline on a known approved version.
