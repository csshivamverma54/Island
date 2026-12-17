# Navigation and tours

In third person the rig attaches to the live island scene. [Navigation](../src/companion/navigation.js) uses the visitor’s position and yaw, samples shoulder and trailing positions, checks ground and building radii, integrates velocity in small time steps and projects the 3D result to a tap target. The island depth buffer provides occlusion. If the rig falls outside the safe area or loses clearance, Mochi returns to a camera-relative guide pose. This is conservative local avoidance. The solver does not model every plant, railing or branch.

Orbit and first-person views use a small transparent Three.js layer. In rooms the projected anchor follows a nearby exhibit when it has a clear sight line. A blocked, cropped or selected exhibit uses a margin anchor. The guide layer keeps the still-room renderer free to sleep. Map and printable views offer text mode. A scene transition changes the guide’s anchor and accessories. There is no continuous world-space flight across the transition.

## Touring

Open **Give me a tour** and choose Quick recruiter, Complete island, Technical or Research. The recruiter sequence has six stops with a 12.5-second autoplay interval. Continue starts timed navigation. Use Previous, Next, Skip intro, Pause, End tour and Return to start. The arrow button collapses the explanation. Outside interactions pause autoplay. Direct visits and reduced motion bypass flights where appropriate. Tour state is in memory. Returning to start restores the originating route and query. It does not reconstruct a hover or a history-only inspection.

On desktop J toggles guide controls. Choose Dismiss Mochi for a persistent restore button. Companion settings are also in the existing preferences station. The visibility switch provides text mode. No destination requires a conversation.
