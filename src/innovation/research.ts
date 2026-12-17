// Only approved public material belongs here. No imports from the project catalog.
export const areas = [
  'research',
  'experiments',
  'ideas',
  'failures',
  'publications',
  'prototypes',
] as const
export const areaNames = [
  'Planning board',
  'Mechanism chamber',
  'Idea drawers',
  'Engineering journal',
  'Document reader',
  'Prototype bench',
]
export type Study = {
  id: string
  title: string
  category: string
  status:
    | 'Concept'
    | 'Investigation'
    | 'Experiment'
    | 'Prototype'
    | 'Completed'
    | 'Discontinued'
    | 'Published'
  visibility: 'public'
  areas: (typeof areas)[number][]
  summary: string
  notes: [string, string][]
  positions?: [number, number][]
  mechanism?:
    | 'memory'
    | 'network'
    | 'agents'
    | 'flow'
    | 'comparison'
    | 'classifier'
    | 'algorithm'
    | 'state'
    | 'custom'
  steps?: [string, string, number[]][]
  images?: string[]
  video?: string
  document?: string
  repository?: string
}
export const research: Study[] = [
  {
    id: 'failure-memory',
    title: 'Learning from a blocked route',
    category: 'Agents',
    status: 'Concept',
    visibility: 'public',
    areas: ['research', 'experiments', 'ideas'],
    mechanism: 'memory',
    summary:
      'Could recalling a failed action help an agent avoid repeating a mistake?',
    notes: [
      [
        'Mechanism',
        'Store a trace with the observed context, attempted action and outcome. Consult similar traces before choosing again.',
      ],
      [
        'Test design',
        'Compare repeat collisions with memory on and off using the same obstacle layouts and seeds.',
      ],
      [
        'Dependency',
        'A stable context representation. A barrier that moved can make an old trace misleading.',
      ],
      ['Open question', 'How quickly should an obsolete trace lose influence?'],
    ],
    steps: [
      ['Observe', 'The junction has two exits.', [0, 1]],
      ['Attempt', 'Try the nearer exit.', [1, 2]],
      ['Block', 'A barrier stops this action.', [2]],
      ['Write', 'Store the context and outcome.', [2, 3]],
      ['Retrieve', 'A matching junction recalls the trace.', [0, 3, 1]],
      ['Divert', 'Consider the other exit.', [1, 4]],
      ['Check', 'Test whether the alternative remains open.', [4, 5]],
    ],
  },
  {
    id: 'adaptive-links',
    title: 'Rewiring a small network',
    category: 'Networks',
    status: 'Concept',
    visibility: 'public',
    areas: ['research', 'experiments', 'ideas'],
    mechanism: 'network',
    summary:
      'When could a change of connections help more than updating weights alone?',
    notes: [
      [
        'Proposal',
        'Track which routes activate. Compare a fixed graph with one that can replace a rarely used edge.',
      ],
      [
        'Method',
        'Hold parameter count and compute budget constant. Compare performance on held-out examples and measure the cost of rewiring.',
      ],
      ['Risk', 'A rarely used edge can matter for a minority class.'],
    ],
    steps: [
      ['Input', 'A sample enters the graph.', [0, 1, 2]],
      ['Activity', 'One path carries most of the response.', [1, 3, 5]],
      ['Candidate', 'Mark a weak connection for review.', [2, 4]],
      ['Rewire', 'Trial a different edge with the same budget.', [2, 3]],
      [
        'Evaluate',
        'Keep the change only if the comparison supports it.',
        [0, 2, 3, 5],
      ],
    ],
  },
  {
    id: 'evidence-loop',
    title: 'Independent evidence checks',
    category: 'Orchestration',
    status: 'Concept',
    visibility: 'public',
    areas: ['research', 'experiments', 'ideas'],
    mechanism: 'agents',
    summary: 'How could a research assistant detect gaps in its own evidence?',
    notes: [
      [
        'Proposal',
        'Separate planning, retrieval and review. Link each claim to a source and isolate unsupported claims.',
      ],
      [
        'Method',
        'Test with deliberately conflicting records and count unsupported conclusions.',
      ],
      [
        'Dependency',
        'A reviewed public corpus and an independent reference set.',
      ],
    ],
    steps: [
      ['Ask', 'Define a testable question.', [0]],
      ['Plan', 'Choose a method and criteria.', [0, 1]],
      ['Gather', 'Collect relevant public sources.', [1, 2]],
      ['Review', 'Separate evidence from assumptions.', [2, 3]],
      ['Test', 'Run the planned comparison.', [3, 4]],
      ['Verify', 'Check the result against the criteria.', [4, 5]],
      ['Revise', 'Return unresolved questions to planning.', [5, 1]],
    ],
  },
  {
    id: 'ambient-routing',
    title: 'The missing waterfall',
    category: 'Audio',
    visibility: 'public',
    status: 'Investigation',
    areas: ['failures'],
    summary: 'The waterfall was nearly inaudible inside the Foundry.',
    notes: [
      [
        'Before',
        'The room was renamed but the mixer still keyed its waterfall preset to data. The new foundry identifier selected the fallback mix.',
      ],
      [
        'Evidence',
        'Previous waterfall gain target 0.012 × environment volume. The intended room key was absent.',
      ],
      [
        'Change',
        'Dispatch by the current room name and mix low rumble with brighter spray. The new spray target varies around 0.60 × environment volume.',
      ],
      [
        'Lesson',
        'When a route changes, test the associated audio scene in addition to the visual scene. Gain settings alone cannot establish perceived loudness.',
      ],
      [
        'Verification',
        'With music and effects disabled, a Chrome capture from the Foundry measured roughly 0.031 RMS relative to digital full scale. The recording contained steady water and intermittent birds. Mute persisted across reload.',
      ],
    ],
  },
  {
    id: 'path-probe',
    title: 'Frontier routing probe',
    category: 'Algorithms',
    visibility: 'public',
    status: 'Prototype',
    areas: ['prototypes'],
    summary: 'Change a barrier on a tiny grid and run a breadth-first search.',
    notes: [
      [
        'Purpose',
        'Check whether a destination is still reachable after an edit.',
      ],
      [
        'Mechanism',
        'A queue explores one edge at a time. Record the predecessor of each newly visited cell to reconstruct a shortest route.',
      ],
      [
        'Limit',
        'Every traversable move has equal cost. The training robot learns separately.',
      ],
    ],
  },
]
export const topics = research.filter((x) => x.steps?.length)
export const researchRoutes = [...areas, ...research.map((r) => r.id)].map(
  (s) => 'innovation/' + s,
)
