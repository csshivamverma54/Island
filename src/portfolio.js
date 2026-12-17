import { researchRoutes } from './innovation/research'
import { games } from './arena/list'
import { gesture, student, github, featured, catalog, routes } from './catalog'
export { gesture, student, github }
export const project = '/projects/gesturebridge',
  score = '/projects/student-score-prediction'
export const bio =
  'I’m Shivam, a Computer Science student in Mumbai. I work on computer vision, machine learning and the software that connects models to people.'
export const experience =
  'Since October 2026, I’ve worked on AI model provider integration, API investigation, debugging and regression testing. I also review code paths, deployment options and hardware compatibility.'
export const education =
  'B.Sc. Computer Science · Nirmala Memorial Foundation College, University of Mumbai. I’ve also completed the Google Data Analytics Professional Certificate.'
export const pages = {
  '/arena': ['Underground AI Arena', 'Six playable chambers'],
  ...Object.fromEntries(
    games.map(([id, title, goal]) => ['/arena/' + id, [title, goal]]),
  ),
  '/featured': ['Featured Project Pavilion', featured.shortDescription],
  '/innovation': [
    'Innovation Foundry',
    'Open experiments and engineering notes',
  ],
  ...Object.fromEntries(
    [...routes, ...researchRoutes].map((r) => [
      '/' + r,
      [
        catalog.find((p) => r === 'featured/' + p.id)?.name ||
          'Innovation Foundry',
        '',
      ],
    ]),
  ),
  '/about': [
    'Shivam Verma',
    bio,
    'I’m interested in how a research idea becomes a usable tool. Sign-language recognition brought me from landmark extraction to debugging entire input and output pipelines. My goal is to build accessible, reliable AI products.',
  ],
  '/projects': [
    'Selected projects',
    'Explore how a sequence of hand landmarks becomes a word or how a regression model estimates a score.',
  ],
  [project]: ['GestureBridge', gesture],
  [score]: ['Student score prediction', student],
  '/skills': [
    'Engineering workshop',
    'Choose a tool to see its role. Project examples appear where the portfolio documents their use.',
  ],
  '/education': ['Education', education],
  '/experience': ['AI/ML Engineering Intern', experience],
  '/contact': [
    'Get in touch',
    'Find me on GitHub to explore my work or discuss a project.',
  ],
  '/resume': ['Career profile', bio],
  '/playground': [
    'Learning lab',
    'Explore nine models and visualizations. Each runs locally in your browser.',
  ],
  '/quick': ['Shivam Verma', bio],
  '/settings': ['Settings', ''],
  '/map': ['Island map', ''],
  '/menu': ['Field guide', ''],
}
export const skills = {
  Programming:
    'Python|Data pipelines and model training|Java|Typed application development|JavaScript|Interactive browser logic|TypeScript|Type-safe interfaces|C++|Efficient native computation',
  'Machine learning':
    'NumPy|Vector and matrix operations|pandas|Cleaning and reshaping tables|scikit-learn|Regression and evaluation|PyTorch|Training neural networks|MediaPipe|Real-time landmark extraction',
  'Data science':
    'SQL|Querying relational data|MySQL|Managing relational databases|Power BI|Interactive reporting|Tableau|Visual exploration|BigQuery|Warehouse analytics',
  Development:
    'Flask|Python web services|React|Component-based interfaces|MongoDB|Document storage|Git|Version history|GitHub|Repository hosting|REST APIs|Connecting software services',
}
export const link = (path, name) =>
  '<a href="' +
  path +
  '">' +
  (name || pages[path]?.[0]) +
  ' <span aria-hidden="true">↗</span></a>'
