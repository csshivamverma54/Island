import { catalog, demo, source } from './catalog'
export { demo }
import {
  bio,
  experience,
  education,
  skills,
  pages,
  gesture,
  student,
  link,
  github,
  project,
  score,
} from './portfolio'

const scoreRepo = github + '/student-performance-prediction',
  netflix = github + '/netflix-content-analysis'
export const gh = link(github, 'GitHub · csshivamverma54')
export const email = 'csshivamverma54@gmail.com'
export const linkedin = link(
  'https://www.linkedin.com/in/csshivamverma54/',
  'LinkedIn',
)
export const mail = link('mailto:' + email, 'Email')
export const pdf = '/Shivam_Verma_ATS_Resume.pdf'
export const download =
  '<a class="primary" download="Shivam_Verma_ATS_Resume.pdf" href="' +
  pdf +
  '">Download résumé ↓</a>'
export const openPDF =
  '<a href="' +
  pdf +
  '" target="_blank" rel="noopener">Open PDF · zoom or print ↗</a>'
export const actions = (...links) =>
  `<div class="actions">${links.join('')}</div>`
export const Timeline = (...rows) =>
  `<ol class="timeline">${rows.map(([k, v]) => `<li><b>${k}</b><p>${v}</p></li>`).join('')}</ol>`
const record = (icon, name, label, body) => ({ icon, name, label, body })
const para = (s) => `<p>${s}</p>`
const allSkills = Object.values(skills).flatMap((s) =>
  s.split('|').filter((_, i) => !(i % 2)),
)
const uses = new Map(
  Object.values(skills).flatMap((s) => {
    const v = s.split('|')
    return v.flatMap((x, i) => (i % 2 ? [] : [[x, v[i + 1]]]))
  }),
)
function SkillModule(name, category) {
  const related = ['Python', 'scikit-learn'].includes(name)
    ? link(score)
    : ['MediaPipe', 'PyTorch', 'GitHub', 'Flask', 'MongoDB', 'React'].includes(
          name,
        )
      ? link(project)
      : name === 'REST APIs'
        ? link('/experience')
        : ''
  return `<details><summary>${name}</summary><small>${category}</small><p>${uses.get(name)}.</p>${related}</details>`
}
const groups = [
  ['Programming', 'Python|Java|JavaScript|TypeScript|C++'],
  ['Data & machine learning', 'NumPy|pandas|scikit-learn|MediaPipe'],
  ['Deep learning', 'PyTorch'],
  ['Web development', 'Flask|React|REST APIs'],
  ['Databases', 'SQL|MySQL|MongoDB'],
  ['Visualization', 'Power BI|Tableau'],
  ['Cloud analytics', 'BigQuery'],
  ['Development tools', 'Git|GitHub'],
]
export const archive = groups.map(([title, names], i) =>
  record(
    ['chip', 'model', 'core', 'lab', 'book', 'data', 'signal', 'settings'][i],
    title,
    names.replaceAll('|', ' · '),
    names
      .split('|')
      .map((n) => SkillModule(n, title))
      .join(''),
  ),
)
function ProjectStation(
  symbol,
  title,
  category,
  problem,
  implementation,
  links,
) {
  return record(
    symbol,
    title,
    category,
    Timeline(['Question', problem], ['Approach', implementation]) +
      actions(...links),
  )
}
export const projects = [
  ProjectStation(
    'hand',
    'GestureBridge',
    'Computer vision',
    'How can a signer exchange words with a speaker?',
    gesture,
    [
      link(project, 'Enter project room'),
      link('/featured/gesturebridge', 'Exhibition'),
      link(source, 'GitHub'),
      link(demo, 'Live demo'),
    ],
  ),
  ProjectStation(
    'score',
    'Student Score Prediction',
    'Machine learning',
    'How do prior marks and study habits relate to exam scores?',
    student,
    [link(score, 'Open regression room'), link(scoreRepo, 'GitHub')],
  ),
  ProjectStation(
    'book',
    'Netflix EDA',
    'Data analysis',
    'How does the mix of titles vary by genre, country and release year?',
    'I analyzed 8,000+ titles using Python, pandas, NumPy, Matplotlib and Seaborn to compare genres, countries, years and cast frequency. In the island simulation, choose a minimum year and compare film and series counts on synthetic data.',
    [link('/playground?demo=8', 'Try the simulation'), link(netflix, 'GitHub')],
  ),
  ProjectStation(
    'data',
    'Power BI Sales Dashboard',
    'Sales analytics',
    'How would a change in unit price affect monthly revenue?',
    'The local sales example multiplies six months of synthetic unit sales by a price you choose. A Power BI workbook and original dashboard results are unavailable.',
    [link('/playground?demo=9', 'Try the sales example')],
  ),
  ...catalog
    .filter(
      (p) => !['gesturebridge', 'student-score-prediction'].includes(p.id),
    )
    .map((p) =>
      ProjectStation(
        'pavilion',
        p.name,
        p.category,
        p.problem,
        p.fullDescription,
        [link('/featured/' + p.id, 'Visit archived exhibition')],
      ),
    ),
]
function CredentialVault(title, category, description, skills) {
  return record(
    'book',
    title,
    category,
    Timeline(
      [[category, title].join(' · '), description],
      ['Field of study', skills],
    ),
  )
}
export const credentials = [
  CredentialVault(
    'Computer Science',
    'B.Sc.',
    'Nirmala Memorial Foundation College of Commerce and Science · University of Mumbai',
    'Computer science · SGPA 9.24, 9.36 and 9.64 in semesters 1–3',
  ),
  CredentialVault(
    'Google Data Analytics',
    'Professional Certificate',
    'Google via Coursera · Completed. No completion date or verification link was supplied.',
    'Data analytics',
  ),
]
function MissionNode(title, focus, work) {
  return record(
    'mission',
    title,
    focus,
    Timeline(
      ['Since October 2026 · AI/ML Engineering Intern', work],
      ['Skills used', focus],
    ) + para('Employer and project outcomes are not published.'),
  )
}
credentials.push(
  CredentialVault(
    'IBM SkillsBuild',
    'AI & Cloud Internship',
    'Remote · 2026',
    'IBM watsonx, prompt engineering and Python',
  ),
)
export const records = {
  '/about': [
    record(
      'profile',
      'Profile',
      'Mumbai, India',
      para(bio) +
        para(pages['/about'][2]) +
        actions(gh, linkedin, link('/contact', 'Contact')),
    ),
    record(
      'book',
      'Education',
      'Academic record',
      Timeline(
        [
          'B.Sc. Computer Science',
          'Nirmala Memorial Foundation College · University of Mumbai',
        ],
        ['Google Data Analytics', 'Professional Certificate · Completed'],
        ['Since October 2026', 'AI/ML Engineering Intern'],
      ) + link('/education', 'Open credential vault'),
    ),
    record(
      'model',
      'Research focus',
      'Computer vision',
      para(pages['/about'][2]) +
        actions(link(project), link(score), link('/playground')),
    ),
    record(
      'mission',
      'Future goals',
      'Accessible AI',
      para(
        'My goal is to build accessible, reliable AI products. With GestureBridge, that means improving recognition and making sure each sign makes it through to text and speech.',
      ) + link(project),
    ),
  ],
  '/projects': projects,
  [project]: [
    record(
      'hand',
      'Sign to text',
      'MediaPipe → PyTorch',
      para(gesture) +
        Timeline(
          [
            'ASL · American Sign Language',
            'The repository includes ASL letter models and WLASL data preparation tools.',
          ],
          [
            'ISL · Indian Sign Language',
            'An ISL welcome demonstration is included. The project uses distinct ASL and ISL label sets. This room uses a simulated pose.',
          ],
        ) +
        link(source, 'GestureBridge repository'),
    ),
    record(
      'signal',
      'Sign to speech',
      'Sentence builder',
      para(
        'Holding a sign adds its word to a sentence. The assembled text provides the speech output. Recognition errors can carry through to speech, so improving recognition remains a goal.',
      ),
    ),
    record(
      'book',
      'Text to sign',
      'Video playback',
      para(
        'The reverse path presents signs through video playback. Try the live interface to explore the available vocabulary.',
      ) + link(demo, 'Live project'),
    ),
    record(
      'chip',
      'Architecture',
      'Model & delivery',
      Timeline(
        [
          'Frame sequence',
          'MediaPipe extracts hand, pose and face landmarks. The PyTorch code includes a temporal attention layer and an LSTM classifier.',
        ],
        [
          'Authentication',
          'The Flask backend supports password login, JWTs and Google OAuth with MongoDB storage.',
        ],
        [
          'Deployment',
          'The repository includes a Python web service and static frontend configuration. The public demo opens on Vercel.',
        ],
      ) + link(source, 'GitHub'),
    ),
  ],
  [score]: [
    record(
      'score',
      'Training inputs',
      'Python · scikit-learn',
      para(student) + link(scoreRepo, 'GitHub'),
    ),
    record(
      'data',
      'Model output',
      'Residuals',
      para(
        'Compare the prediction plane with the synthetic observations. The error shown is for these simulated students only.',
      ),
    ),
  ],
  '/skills': archive,
  '/education': credentials,
  '/experience': [
    MissionNode(
      'Integration',
      'AI models · APIs',
      'Investigate provider APIs and connect AI models.',
    ),
    MissionNode(
      'Verification',
      'Debugging · regression testing',
      'Trace bugs through the codebase and run regression tests.',
    ),
    MissionNode(
      'Deployment',
      'Hardware compatibility',
      'Assess hardware compatibility and deployment options.',
    ),
  ],
  '/playground': [
    record(
      'model',
      'Model inputs',
      'Forward pass',
      para(
        'Change the input and follow it through three hidden units to the sigmoid output. The weights are fixed.',
      ),
    ),
    record(
      'score',
      'Evaluation',
      'Regression',
      para(
        'Change points per study hour to compare the prediction plane with a synthetic sample.',
      ) + link(score),
    ),
    record(
      'data',
      'Visualization',
      'Clustering & classes',
      para(
        'Choose K-means to follow cluster centers or Decision boundary to change which observations fall in the orange class.',
      ),
    ),
  ],
  '/contact': [
    record(
      'signal',
      'Contact options',
      'Public channels',
      actions(gh, linkedin, link('mailto:' + email, email)),
    ),
  ],
  '/settings': [
    record(
      'settings',
      'Preferences',
      'On this device',
      para(
        'Graphics, weather, sound and navigation preferences apply to the island. Reduced motion also controls station transitions.',
      ),
    ),
  ],
}
export function profile() {
  return `<section class="profile"><h2>Shivam Verma</h2>${para(bio)}
 <h3>Experience</h3><b>AI/ML Engineering Intern</b>${para(experience)}<p>IBM SkillsBuild AI & Cloud Internship · Remote, 2026. TechTatva participant in 2025 and Data Science & ML volunteer in 2026.</p>
 <h3>Selected projects</h3>${link(project)}${para(gesture)}${link(score)}${para(student.split(' The interactive')[0])}
 ${link(netflix, 'Netflix Content Data Analysis')}${para('I cleaned and explored more than 8,000 titles across genres, countries, release years and cast frequency.')}
 <h3>Technical skills</h3>${para(allSkills.concat(['R', 'FastAPI', 'FAISS', 'Hugging Face', 'LoRA', 'QLoRA', 'Matplotlib', 'Seaborn', 'Docker', 'GitHub Actions']).join(' · '))}
 <h3>Education & certification</h3>${para(education)}
 <h3>Contact</h3>${actions(gh, linkedin, link('mailto:' + email, email))}</section>`
}
