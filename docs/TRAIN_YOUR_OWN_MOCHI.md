# Train Your Own Mochi

![Training floor](arena/heat.jpg)

Open /arena/train-mochi. The amber-capped miniature starts on blue. Green is the goal. A new Q-table is zeroed. Try Evaluate before training. On the default board the tie rule sends it into a loop.

1. Select Train for visible exploration or Train 300 for a worker batch. Use Hold, Pause or the speed setting in Tools. Training after a batch continues from its learned values.
2. Choose Visit heat or Policy arrows in Tools. Select any tile for its four action values. Learning curve shows the latest 40 episode outcomes. Compare shortest path reveals a legal BFS route in gold.
3. Evaluate runs a separate greedy test with no updates. Replay uses the last recorded training episode. Save stores the current maze, visits and policy. Load maze & policy restores them together. Editing the maze starts new learning.
4. Choose Build maze. Place a barrier, move the goal or change grid size. A required blue checkpoint must be visited first. Amber energy pays once. A red cross costs ten. Unsolvable edits are refused. Select Done.
5. Race is available after a greedy run succeeds. Both start together after three seconds. Use arrows, WASD or the virtual pad. At both finishes or the time limit the game shows times, moves, impacts and efficiency relative to the shortest legal route. Challenge generates progressively larger mazes with a move budget.

The success percentage includes early training failures. A successful exploratory episode does not guarantee the current greedy policy will win. The optimal comparison counts moves and ignores terrain cost. The training algorithm only reads transition rewards and its state-action table.

[Implementation](../src/arena/train.js) · [Update rule](AI_ALGORITHMS.md) · [Recording](arena/train-mochi.webm)
