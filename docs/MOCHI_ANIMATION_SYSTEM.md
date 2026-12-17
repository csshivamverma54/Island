# Motion and expression

[State machine](../src/companion/state.js) assigns a timed priority to each action. Interaction takes precedence over travel, arrival, inspection and hover. Meaningful input restarts inactivity timing. Observation begins after 15 seconds, drowsiness after 45 and sleep after 90. Speech cancels the previous line. Repeated clicks cycle surprise and celebration. Simulation reactions have a cooldown.

The [face](../src/companion/face.js) paints two eyes on a cached texture. Interpolated parameters drive curvature, height, asymmetry, blush and sparkles. Blink timing differs between eyes. Pose updates coordinate head tilt, ear angle, hand lifts, opening the arms, clapping and changing thruster intensity. The same joints support normal, happy, excited, curious, thinking, confused, sleepy, sleeping, surprised, proud, shy, focused and waving states. The helipad has a farewell variation.

Room behavior includes an approach gesture in the Pavilion, a slow hover with a pocket book in the library, protective goggles at the chamber and a tool in the workshop. Reduced motion freezes ambient oscillation and snaps pose and navigation changes. State timing and direct interaction remain available. Wire new reactions to controller events instead of creating independent animation loops.
