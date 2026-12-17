export function lines(w, h, k) {
  const out = []
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++)
      for (const [dx, dy] of [
        [1, 0],
        [0, 1],
        [1, 1],
        [-1, 1],
      ]) {
        const u = x + dx * (k - 1),
          v = y + dy * (k - 1)
        if (u >= 0 && u < w && v >= 0 && v < h)
          out.push(
            Array.from({ length: k }, (_, i) => x + i * dx + w * (y + i * dy)),
          )
      }
  return out
}
const tiny = lines(3, 3, 3),
  four = lines(7, 6, 4)
export function won(b) {
  for (const l of b.length === 9 ? tiny : four)
    if (b[l[0]] && l.every((j) => b[j] === b[l[0]])) return b[l[0]]
  return b.includes(0) ? 0 : 3
}
export function moves(b) {
  if (b.length === 9) return [4, 0, 2, 6, 8, 1, 3, 5, 7].filter((j) => !b[j])
  return [3, 2, 4, 1, 5, 0, 6]
    .map((c) => {
      let j = c + 35
      while (j >= 0 && b[j]) j -= 7
      return j
    })
    .filter((j) => j >= 0)
}
export function chooseMove(board, level = 3, rng = Math.random) {
  const b = board.slice(),
    small = b.length === 9,
    start = performance.now(),
    budget = [8, 17, 34, 55][level]
  let states = 0,
    depth = 0,
    candidates = [],
    cut = false
  function search(player, left, alpha, beta) {
    states++
    if (!small && !(states % 64) && performance.now() - start > budget) {
      cut = true
      return 0
    }
    const w = won(b)
    if (w) return w === 3 ? 0 : w === player ? 10000 + left : -10000 - left
    if (!left) {
      let total = 0
      for (const row of small ? tiny : four) {
        let us = 0,
          them = 0
        for (const j of row) if (b[j]) b[j] === player ? us++ : them++
        if (!us || !them)
          total += (us ? 1 : -1) * ([0, 1, 7, 48][us + them] || 0)
      }
      return total
    }
    let best = -Infinity
    for (const j of moves(b)) {
      b[j] = player
      const score = -search(3 - player, left - 1, -beta, -alpha)
      b[j] = 0
      best = Math.max(score, best)
      alpha = Math.max(best, alpha)
      if (alpha >= beta || cut) break
    }
    return best
  }
  if (won(b)) return { move: -1, depth, states, candidates }
  const limit = small ? [1, 3, 6, 9][level] : [1, 3, 5, 7][level]
  for (let d = 1; d <= limit; d++) {
    const row = []
    for (const j of moves(b)) {
      b[j] = 2
      const score = -search(1, d - 1, -Infinity, Infinity)
      b[j] = 0
      row.push({ cell: j, score })
      if (cut) break
    }
    if (cut) break
    depth = d
    candidates = row.sort((a, b) => b.score - a.score)
  }
  const index =
    level === 0 && rng() < 0.4 ? Math.floor(rng() * candidates.length) : 0
  return {
    move: candidates[index]?.cell ?? moves(b)[0],
    depth,
    states,
    candidates,
  }
}
// Receives only public observations and free indices.
export function memoryChoice(free, observed, first, rng = Math.random) {
  const seen = free.filter((j) => observed.has(j))
  const match =
    first != null
      ? seen.find((j) => observed.get(j) === observed.get(first))
      : seen.find((j) =>
          seen.some((k) => k !== j && observed.get(k) === observed.get(j)),
        )
  const unseen = free.filter((j) => !observed.has(j)),
    pool = unseen.length ? unseen : free
  return {
    move: match ?? pool[Math.floor(rng() * pool.length)],
    reason: match != null ? 'Remembered pair' : 'Sample from unpaired cards',
    seen,
  }
}
