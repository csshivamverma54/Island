import { chooseMove, won, memoryChoice } from './search'
import { init as mazeGame } from './train'
import { shortest } from './learning'
export function init(A) {
  const picks = ['Three in a row', 'Four in a row', 'Maze race', 'Memory pairs']
  const params = new URLSearchParams(location.search),
    kind = Math.max(0, picks.indexOf(params.get('match'))),
    level = ['0', '1', '2', '3'].includes(params.get('level'))
      ? +params.get('level')
      : 1
  const {
    choice,
    button: b,
    tools,
    note,
    metal,
    cream,
    brass,
    box,
    cyl,
    group,
    label,
  } = A
  function menu() {
    tools(
      choice('Match', picks, kind) +
        choice(
          'Difficulty',
          ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
          level,
        ) +
        b('rematch', 'Rematch') +
        b('why', 'Why this move?') +
        b('history', 'History') +
        (kind === 2 ? A.pad() : ''),
    )
  }
  function change(k, v) {
    if (['Match', 'Difficulty'].includes(k)) {
      A.go(
        '/arena/human-vs-ai?match=' +
          encodeURIComponent(picks[k === 'Match' ? v : kind]) +
          '&level=' +
          (k === 'Difficulty' ? v : level),
      )
      return true
    }
    if (k === 'history') {
      A.manual(
        'Match history',
        A.read('matches', [])
          .map((x) => '<p>' + String(x).replace(/[<>]/g, '') + '</p>')
          .join('') || 'Play a match to start your history.',
      )
      return true
    }
  }
  function record(line) {
    A.save(
      'matches',
      [picks[kind] + ' · ' + line, ...A.read('matches', [])].slice(0, 20),
    )
  }
  menu()
  if (kind === 2) {
    const alg = level > 1 ? 'A*' : 'BFS',
      game = mazeGame(A, alg)
    const reset = () => {
      game.reset()
      game.race(alg)
    }
    reset()
    return {
      ...game,
      reset,
      help: [
        'Beat the search robot to the green beacon.',
        alg + ' computes a shortest legal route.',
        'Search uses a queue or a priority ordered frontier. All moves have equal time.',
        shortest,
      ],
      action(k, v) {
        if (change(k, v)) return
        if (k === 'rematch') reset()
        else if (k === 'why')
          A.manual(
            alg,
            'Equal step costs. The benchmark route takes ' +
              game.inspect().optimal +
              ' steps.',
          )
        else game.action(k, v)
      },
    }
  }
  const memory = kind === 3,
    w = [3, 7, 7, 4][kind],
    h = [3, 6, 6, 4][kind],
    scale = Math.min(9.9 / w, 7.88 / h)
  let board,
    deck,
    turn,
    visible,
    taken,
    score,
    delay,
    done,
    memo,
    log,
    cursor = 0,
    review = 0
  const cells = [],
    palette = [0xeabc63, 0x258981, 0xef614b]
  const table = group(A.floor)
  box(
    table,
    0,
    0.121,
    0,
    w * scale + 0.43,
    0.32,
    h * scale + 0.43,
    0x75462c,
    0.131,
  )
  const faces = ['Sun', 'Reef', 'Ray', 'Bay', 'Sky', 'Sea', 'Owl', 'Fern']
  for (let j = 0; j < w * h; j++) {
    const g = group(
      table,
      ((j % w) - (w - 1) / 2) * scale,
      0.32,
      (Math.floor(j / w) - (h - 1) / 2) * scale,
    )
    g.scale.setScalar(scale)
    const tile = box(
      g,
      0,
      0,
      0,
      0.958,
      0.105,
      0.958,
      new A.T.MeshStandardMaterial({ color: 0x16383c }),
      0.047,
    )
    const disc = cyl(
      g,
      0,
      0.09,
      0,
      0.35,
      0.097,
      new A.T.MeshStandardMaterial({ color: brass }),
      0.364,
      40,
    )
    const rim = cyl(g, 0, 0.15, 0, 0.27, 0.015, cream, 0.27, 36)
    const chip = cyl(g, 0, 0.166, 0, 0.222, 0.026, metal, 0.222, 36)
    cells.push({ g, tile, disc, rim, chip })
  }
  const tags = []
  if (memory)
    for (let j = 0; j < 16; j++) {
      const text = label(
        table,
        0,
        0.75,
        0,
        0.88 * scale,
        0.61 * scale,
        faces[j % 8],
        '',
        '#fae4b2',
        '#173940',
      )
      text.rotation.x = -Math.PI / 2
      tags.push(text)
    }
  function reset() {
    turn = 1
    visible = []
    taken = new Set()
    score = [0, 0, 0]
    delay = 0
    done = false
    memo = new Map()
    log = []
    board = Array(w * h).fill(0)
    deck = board.map((_, j) => j)
    for (let j = deck.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1))
      ;[deck[j], deck[k]] = [deck[k], deck[j]]
    }
    for (let j = 0; j < deck.length; j++)
      if (memory) {
        const a = tags[deck[j]],
          p = cells[j].g.position
        a.position.set(p.x, 0.52, p.z)
      }
    note(
      memory
        ? 'Reveal two matching cards. Both players see each reveal.'
        : kind === 1
          ? 'Drop a teal piece into a column. Connect four to win.'
          : 'Place a teal ring. Make a line of three before red does.',
    )
  }
  reset()
  A.view(0.94, 1.15, 0, 0, 0, Math.max(w * scale + 1, 9))
  function end(winner) {
    done = true
    const msg = ['', 'You won', 'AI won', 'Draw'][winner]
    record(msg)
    note(
      msg + '. Choose Rematch to play again.',
      winner === 1 ? 'excited' : 'happy',
      true,
    )
    if (winner === 1) A.award(2)
  }
  function place(j) {
    if (j < 0 || j >= board.length || done || A.paused) return
    if (kind === 1) {
      j = (j % 7) + 35
      while (j >= 0 && board[j]) j -= 7
    }
    if (j < 0 || board[j] || visible.includes(j)) return
    A.beep(turn === 1 ? 410 : 275)
    if (memory) {
      visible.push(j)
      memo.delete(j)
      memo.set(j, deck[j] % 8)
      if (memo.size > [2, 5, 9, 16][level])
        memo.delete(memo.keys().next().value)
      delay = visible.length === 2 ? 0.93 : turn === 2 ? 0.72 : 0
    } else {
      board[j] = turn
      cells[j].disc.position.y = 0.41
      const r = won(board)
      if (r) end(r)
      else {
        turn = 3 - turn
        delay = turn === 2 ? 0.52 : 0
      }
    }
  }
  function step(dt) {
    if (done || !delay) return
    delay = Math.max(0, delay - dt)
    if (delay) return
    if (visible.length === 2) {
      const [a, b] = visible
      if (deck[a] % 8 === deck[b] % 8) {
        score[turn]++
        board[a] = board[b] = turn
        memo.delete(a)
        memo.delete(b)
      } else turn = 3 - turn
      visible = []
      if (score[1] + score[2] === 8) {
        end(score[1] === score[2] ? 3 : score[1] > score[2] ? 1 : 2)
        return
      }
      delay = turn === 2 ? 0.66 : 0
      return
    }
    if (turn === 2) {
      const decision = memory
        ? memoryChoice(
            board
              .map((_, i) => i)
              .filter((i) => !board[i] && !visible.includes(i)),
            memo,
            visible[0],
          )
        : chooseMove(board, level)
      log.push(decision)
      place(decision.move)
      if (!memory && !done)
        note(
          'Red chose ' +
            (kind === 1
              ? 'column ' + ((decision.move % w) + 1)
              : 'square ' + (decision.move + 1)) +
            '. Inspect the search with Why this move?',
          'focused',
        )
    }
  }
  const user = (j) => {
    if (!delay && turn === 1) place(j)
  }
  function explain() {
    const d = log[review]
    A.manual(
      'Decision ' + (d ? review + 1 : 0),
      d
        ? b('prev', 'Previous') +
            b('next', 'Next') +
            '<p>Selected cell ' +
            (d.move + 1) +
            ' · ' +
            (d.reason ||
              'Depth ' + d.depth + ' · ' + d.states + ' positions examined') +
            '</p><pre>' +
            JSON.stringify(d.candidates || d.seen, null, 2) +
            '</pre>'
        : 'Let the opponent move first.',
    )
  }
  return {
    reset,
    step,
    point(v, phase) {
      if (phase !== 'start') return
      const x = Math.floor(v.x / scale + w / 2),
        y = Math.floor(v.z / scale + h / 2)
      if (x >= 0 && x < w && y >= 0 && y < h) user(y * w + x)
    },
    key(k) {
      if (k === 'choose') user(cursor)
      cursor = Math.min(
        board.length - 1,
        Math.max(0, cursor + ({ up: -w, left: -1, right: 1, down: w }[k] || 0)),
      )
    },
    action(k, v) {
      if (change(k, v)) return
      if (k === 'rematch') reset()
      else {
        review =
          k === 'why'
            ? log.length - 1
            : Math.max(
                0,
                Math.min(log.length - 1, review + (k === 'next' ? 1 : -1)),
              )
        explain()
      }
    },
    paint(dt) {
      cells.forEach(({ tile, disc, rim, chip }, i) => {
        tile.material.emissive.setHex(i === cursor ? 0x32646a : 0)
        disc.visible = !!board[i]
        disc.material.color.setHex(palette[board[i]])
        disc.position.y = Math.max(0.102, disc.position.y - dt * 1.82)
        rim.visible = chip.visible = board[i] === 1
        if (memory) tags[deck[i]].visible = visible.includes(i) || !!board[i]
      })
      A.status(
        picks[kind] +
          ' · ' +
          (done ? 'Finished' : turn === 1 ? 'Your move' : 'AI thinking') +
          (memory ? ' · You ' + score[1] + ' / AI ' + score[2] : ''),
      )
    },
    help: memory
      ? [
          'Find pairs before your rival does.',
          'The rival stores recently revealed card values in a bounded map.',
          'The decision function receives free positions and its limited observation history only.',
          memoryChoice,
        ]
      : [
          'The opponent looks ahead before committing.',
          'Negamax flips perspective after each move. Alpha-beta pruning cuts branches that cannot affect the choice.',
          'Center-first ordering and iterative deepening preserve the last complete search. Four-in-a-row uses a time budget.',
          chooseMove,
        ],
    inspect: () => ({ board, turn, decision: log.at(-1) }),
  }
}
