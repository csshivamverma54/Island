# Current routes

The two original locations now serve [the Pavilion](FEATURED_PROJECT_PAVILION.md) and [the Foundry](INNOVATION_FOUNDRY.md). Use /featured, /featured/gesturebridge, /featured/student-score-prediction, /innovation and the generated /innovation section and entry paths. The original /projects/gesturebridge remains an independent hand demonstration. /data-science redirects to /innovation and its demo queries open /playground. Mochi is available through J. Historical route names below refer to the earlier release.

# AI/ML Island route map

The audit below records the initial plan. The final [room guide](DESTINATION_DESIGN.md) and [implementation](DESTINATION_IMPLEMENTATION.md) replace the proposed permanent shell, markers and breadcrumb treatment with object picking, compact controls and an on-demand directory. The owner later supplied contact details and an actual résumé.

Audit of 4275310 before implementation. Entry is index.html → src/main.ts. The ten sites in src/geo.ts supply coordinates and paths to campus meshes, orbit selection, walking entry and the map. Station numbers follow that array. Secondary pages currently use portfolio.content, optional world/room and lab, map.chart or main.settings. Each row below names the planned destination and its principal controls inside SecondaryPageShell.

| Existing URL | Purpose | Landmark or way in | New location | Components | Content retained |
|---|---|---|---|---|---|
| / and /island | Intro and world hub | Direct or return | Unchanged island | engine, controls, HUD | Camera, modes, sound, map, menu, quick, settings |
| /about | Profile | Research headquarters | Research Headquarters | Timeline, DetailOverlay | Shivam, Mumbai, studies, research interests and goals, GitHub, projects, playground |
| /projects | Selected work | Neural observatory | Project Laboratory | ProjectStation, DetailOverlay | Both project rooms and playground plus links into existing analytics |
| /projects/gesturebridge | Sign communication | Computer vision lab | GestureBridge | HolographicTerminal, lab | MediaPipe, PyTorch, sentences, speech, video, limitation, repo, simulated hand |
| /data-science | Analytics | Data science center | Data Observatory | HolographicTerminal, lab | Synthetic Netflix, sales, regression and scatter, score room |
| /skills | Tools | Engineering workshop | Technology Archive | SkillModule | All 21 names, uses and documented relationships |
| /education | Academic record | Research library | Credential Vault | CredentialVault, Timeline | B.Sc., college, university and Google certificate |
| /experience | Internship | Experience tower | Mission Control | MissionNode, Timeline | Role since October 2026, integration, verification, deployment |
| /contact | Reach Shivam | Communication lighthouse | Contact Terminal | ContactForm | GitHub profile |
| /playground | ML experiments | Underground AI playground | AI Playground | HolographicTerminal, lab | All seven local experiments and controls |
| /resume | Printable profile | Departure helipad | Career Command | InWorldPanel | Quick Portfolio fallback, no supplied résumé file |
| /projects/student-score-prediction | Regression project | Via projects and data science | Score Prediction | HolographicTerminal, lab | Training features, Python, scikit-learn, simplified model and scatter |
| /quick | Printable summary | Intro, footer, pages, WebGL fallback | Visitor Center | InWorldPanel, IslandDirectory | Bio, projects, tools, internship, studies, print, GitHub, destinations |
| /map | Geographic navigation | M, Map or Explore | Island Map | LocationMarker, IslandDirectory | Topography, position, heading, ten visits and walk actions |
| /menu | Directory | Menu or Escape | Field Guide | IslandDirectory | Ten stations, score room, settings |
| /settings | Preferences | Sliders icon or menu | Systems Control | InWorldPanel, settings | Graphics, time, weather, motion, sensitivity and four audio controls |

Existing links include https://github.com/csshivamverma54 and its /GestureBridge repository. The original common footer links to /quick and /menu. Internal anchors use history.pushState, popstate renders history and tools/static.mjs emits directory indexes. No standalone publications, certificates, sales, Netflix or other project routes exist. Keep those records in their parent destinations. No supplied email, LinkedIn, certificate images, résumé, API endpoint, employer or accuracy metrics in the checkout.
