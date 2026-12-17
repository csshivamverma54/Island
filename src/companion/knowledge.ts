import { games } from '../arena/list'
import { featured, catalog, github } from '../catalog'
import { skills, education } from '../portfolio'
import { email } from '../records'
export interface MochiAIProvider {
  initialize(): Promise<void>
  isAvailable(): Promise<boolean>
  choose(
    message: string,
    location: string,
    answers: ReadonlyArray<{ id: string; answer: string }>,
  ): Promise<string>
}
type Fact = { id: string; terms: string; answer: string; path: string }
const fact = (
  id: string,
  terms: string,
  answer: string,
  path: string,
): Fact => ({ id, terms, answer, path })
export const facts = [
  ...games.map(([id, title, goal]) =>
    fact(
      id,
      title.toLowerCase() + '|' + id.replaceAll('-', ' '),
      goal,
      '/arena/' + id,
    ),
  ),
  fact(
    'profile',
    'who is shivam|about|profile|introduction|headquarters|background',
    'Shivam Verma studies Computer Science in Mumbai. He builds computer vision and machine learning applications.',
    '/about',
  ),
  fact(
    'featured',
    'best project|flagship|featured|pavilion|mvp|top project',
    featured.name +
      ' is the featured project. ' +
      featured.shortDescription +
      '.',
    '/featured',
  ),
  fact(
    'projects',
    'projects|observatory|project list|portfolio',
    'The observatory holds GestureBridge, Student Score Prediction, Netflix analysis and a sales dashboard record.',
    '/projects',
  ),
  fact(
    'research',
    'research|foundry|innovation|experiments|latest research',
    'The Foundry has concept studies on failure memory, network rewiring and agent review. Try stepping through a mechanism.',
    '/innovation',
  ),
  fact(
    'publications',
    'publications|paper|published|preprint',
    'There are no verified publications on file. I can show you the open research questions.',
    '/innovation/publications',
  ),
  fact(
    'failure',
    'failure|bug|waterfall|debugging',
    'The room changed names but the waterfall mix still used the old identifier. The journal explains how we tracked that down.',
    '/innovation/failures',
  ),
  fact(
    'skills',
    'skills|workshop|tools|programming',
    'Shivam lists Python, Java, JavaScript, TypeScript and C++. His ML tools include PyTorch and scikit-learn.',
    '/skills',
  ),
  fact(
    'models',
    'machine learning|algorithms|models',
    'His projects use linear regression and sequence classification. Try clustering, gradient descent and more at the Arena model bench.',
    '/playground?demo=0',
  ),
  fact(
    'arena',
    'arena|games|robotics|playground',
    'Choose a door underground. Teach a tiny Mochi, play a strategy match or evolve a driver.',
    '/arena',
  ),
  fact(
    'school',
    'certifications|certificate|education|degree|college|library|university',
    education,
    '/education',
  ),
  fact(
    'experience',
    'experience|internship|intern|employment|work history',
    'As an AI/ML Engineering Intern, Shivam works on model provider integration, API debugging, regression testing and deployment checks.',
    '/experience',
  ),
  fact(
    'contact',
    'contact|lighthouse|mail|email|linkedin',
    'Reach Shivam at ' +
      email +
      '. The lighthouse can prepare a draft in your email app.',
    '/contact',
  ),
  fact(
    'resume',
    'resume|cv|helipad',
    'Open the portfolio folder at the helipad to read or download Shivam’s résumé.',
    '/resume',
  ),
  fact(
    'neural',
    'neural network|neural|activation|forward propagation|playground',
    'Each hidden unit weights its input, adds a bias and applies an activation. The output combines the three responses. Move the bias slider to try it.',
    '/playground?demo=0',
  ),
  fact(
    'map',
    'map|directions|find a destination|where am i',
    'Use the map to travel to a building or start walking outside it.',
    '/map',
  ),
  fact(
    'home',
    'island|home|back outside|back to the island',
    'Let’s head back to the island.',
    '/island',
  ),
  fact(
    'github',
    'github|git hub',
    'Shivam shares his work at github.com/csshivamverma54.',
    github,
  ),
  fact(
    'netflix',
    'netflix|catalog|eda',
    'Shivam analyzed over 8,000 titles. The Playground uses synthetic data to illustrate the same kind of comparison.',
    '/playground?demo=8',
  ),
  fact(
    'sales',
    'sales|power bi dashboard',
    'Try changing the price to see how it affects synthetic monthly revenue.',
    '/playground?demo=9',
  ),
  fact(
    'mochi',
    'mochi|who are you|hello|hi',
    'I’m Mochi, Shivam’s digital island guide. Ask me about his work or pick a tour.',
    '',
  ),
  ...catalog.map((p) =>
    fact(
      p.id,
      [clean(p.name), clean(p.id), ...(p.aliases || [])].join('|'),
      p.name +
        ' · ' +
        (p.id === 'gesturebridge' ? p.fullDescription : p.shortDescription),
      p === featured ? '/featured' : p.original,
    ),
  ),
  ...Object.values(skills).flatMap((line) => {
    const tokens = line.split('|')
    return tokens.flatMap((name, i) =>
      i % 2
        ? []
        : [
            fact(
              'tool' + name,
              name.toLowerCase(),
              name +
                ' is in Shivam’s toolkit for ' +
                tokens[i + 1].toLowerCase() +
                '.',
              '/skills',
            ),
          ],
    )
  }),
]
function clean(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim()
}
function near(a: string, b: string) {
  if (b.length < 5 || Math.abs(a.length - b.length) > 1) return false
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const old = row[j]
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        prev + Number(a[i - 1] !== b[j - 1]),
      )
      prev = old
    }
  }
  return row[b.length] <= 1
}
export function assistant(provider?: MochiAIProvider) {
  let previous = '',
    ready: Promise<void> | undefined
  return async (message: string, path: string) => {
    const m = clean(message).slice(0, 240),
      words = m.split(' ')
    const command =
      /\b(take|show|open|go|visit|guide|explore|back|bring|find)\b/.test(m)
    const result = (entry: Fact, move = command) => {
      previous = entry.id
      return { ...entry, move: move && entry.path.startsWith('/') }
    }
    const selected =
      catalog.find((p) => m.includes(clean(p.name))) ||
      catalog.find((p) => path.endsWith('/' + p.id)) ||
      catalog.find((p) => p.id === previous) ||
      featured
    if (/\b(its source|its github|its repository)\b/.test(m))
      return result(
        fact(
          selected.id,
          '',
          'Here is the source workstation for ' + selected.name + '.',
          '/featured/' + selected.id + '?exhibit=6',
        ),
      )
    if (/\b(who is shivam|tell me about shivam)\b/.test(m))
      return result(facts[0])
    if (
      /\b(architecture|how does it work|its stack|tech stack|metrics|accuracy|limitations|what about its results|its source)\b/.test(
        m,
      )
    ) {
      const info = /accuracy|metrics|results|limitations/.test(m)
      return result(
        fact(
          selected.id,
          '',
          info
            ? [
                ...selected.metrics.map((row) => row[0] + ' ' + row[1]),
                selected.limitations[0],
              ].join('. ')
            : selected.architecture.map((a) => a[0]).join(' → '),
          '/featured/' + selected.id + '?exhibit=' + (info ? 4 : 2),
        ),
      )
    }
    let winner: Fact | undefined,
      score = 0
    if (
      !/\b(salary|address at home|age|married|birthday|password|religion|gpa|phone|favorite|favourite|secret|employer)\b/.test(
        m,
      )
    )
      for (const item of facts) {
        for (const term of item.terms.split('|')) {
          const hit = (' ' + m + ' ').includes(' ' + term + ' ')
            ? term.length + 4
            : words.some((w) => near(w, term))
              ? term.length
              : 0
          if (hit > score) {
            winner = item
            score = hit
          }
        }
      }
    if (winner) return result(winner)
    if (
      previous !== 'unknown' &&
      /^(tell me more|what else|more|explain it)$/.test(m) &&
      catalog.some((p) => p.id === previous)
    )
      return result(
        fact(selected.id, '', selected.fullDescription, selected.original),
      )
    if (provider) {
      try {
        const limit = new Promise<never>((_, reject) =>
          setTimeout(() => reject(Error('Provider unavailable')), 2600),
        )
        const id = await Promise.race([
          limit,
          (async () => {
            await (ready ??= provider.initialize())
            if (await provider.isAvailable())
              return provider.choose(
                message,
                path,
                facts.map(({ id, answer }) => ({ id, answer })),
              )
          })(),
        ])
        const safe = facts.find((f) => f.id === id)
        if (safe) return result(safe, false)
      } catch {
        ready = undefined
      }
    }
    return result(
      fact(
        'unknown',
        '',
        'I don’t have verified information about that. Try asking about a project, skill or internship.',
        '',
      ),
      false,
    )
  }
}
