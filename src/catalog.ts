// Public material only. This file also feeds the static route generator.
interface PortfolioProject {
  aliases?: string[]
  id: string
  name: string
  category: string
  status: string
  shortDescription: string
  fullDescription: string
  problem: string
  audience: string
  features: string[]
  technologies: string[]
  brand: string
  logo?: string
  screenshots: [string, string][]
  video?: string
  architecture: [string, string, string][]
  metrics: [string, string, string][]
  limitations: string[]
  developmentHistory: [string, string, string?][]
  links: [string, string][]
  original: string
}
export const github = 'https://github.com/csshivamverma54',
  source = github + '/GestureBridge',
  demo = 'https://gesture-bridge.vercel.app'
export const gesture =
  'GestureBridge uses MediaPipe to extract hand, face and pose landmarks from camera frames. A PyTorch classifier maps sequences of processed keypoints to words. Holding signs builds a sentence for text and speech output. The reverse direction uses video playback. Recognition accuracy is still a work in progress.'
export const student =
  'I trained a Python and scikit-learn linear regression model to estimate student scores from study hours, previous marks and practice papers. The original project achieved R² = 0.9869, as reported in my résumé. The interactive experiment uses synthetic observations and a simplified model with two inputs.'
const cameraFix = source + '/commit/02cb335d'
export const catalog: PortfolioProject[] = [
  {
    id: 'gesturebridge',
    aliases: ['gesture bridge', 'sign language', 'computer vision'],
    name: 'GestureBridge',
    category: 'Computer vision',
    status: 'Working prototype',
    brand: '#7565ce',
    original: '/projects/gesturebridge',
    shortDescription: 'From signs to sentences and speech',
    fullDescription: gesture,
    problem:
      'A signer and a speaking partner may have no common language. A single recognized word rarely carries a whole thought.',
    audience:
      'Signers and conversation partners can assemble short messages. Recognition depends on the trained vocabulary and recording conditions. Use a qualified interpreter for critical communication.',
    features: [
      'Hold a sign to build a sentence',
      'Read the words or play them aloud',
      'Watch sign videos for the reverse direction',
    ],
    technologies: ['MediaPipe', 'PyTorch', 'React', 'Flask'],
    screenshots: [
      [
        '/exhibit/desktop.jpg',
        'Desktop · Compare the sign demonstration with the language selector beside it.',
      ],
      [
        '/exhibit/mobile.jpg',
        'Mobile · The sample moves below the introduction on a narrow screen.',
      ],
    ],
    architecture: [
      [
        'Camera',
        'The signer makes a gesture.',
        'A camera supplies an ordered sequence of video frames.',
      ],
      [
        'Landmarks',
        'Follow the hands, face and body.',
        'MediaPipe estimates landmark coordinates in each frame.',
      ],
      [
        'Features',
        'Collect movement over time.',
        'Arrange keypoints in temporal order to form a sequence of input features.',
      ],
      [
        'Classifier',
        'Match the movement to a known sign.',
        'A trained PyTorch model maps the sequence to a word class.',
      ],
      [
        'Sentence',
        'Hold a sign to add a word.',
        'The application accumulates accepted predictions in a sentence buffer.',
      ],
      [
        'Text',
        'Read the assembled message.',
        'The interface renders the current sentence as text.',
      ],
      [
        'Speech',
        'Play the sentence aloud.',
        'The assembled text supplies input to speech synthesis.',
      ],
    ],
    metrics: [
      ['Output classes', '348', 'Word model'],
      ['Sequence length', '45', 'Frames'],
      ['Landmark vector', '218', 'Values per frame'],
    ],
    limitations: [
      'Accuracy remains a development goal. The figures in the original screenshots are product copy. No reproducible benchmark, test split or latency study was supplied.',
      'The island demonstration uses a scripted hand. It never requests camera access.',
    ],
    developmentHistory: [
      ['Goal', 'Make a signed message readable and audible.'],
      [
        'Interface',
        'Redesigned the 3D interface.',
        source + '/commit/1934f297',
      ],
      [
        'Welcome sequence',
        'Refined the anatomical hand rig.',
        source + '/commit/0008d050',
      ],
      [
        'Playback',
        'Integrated ISL and ASL welcome video and text-to-sign streaming.',
        source + '/commit/676d42c8',
      ],
      [
        'Camera lifecycle',
        'Addressed a locked webcam and crash in SignToText. Added word-mode model artifacts.',
        cameraFix,
      ],
      [
        'Next question',
        'How reliably does recognition generalize to different signers?',
      ],
    ],
    links: [
      ['Open live application', demo],
      ['GitHub repository', source],
      ['Model metadata', source + '/blob/master/backend/ml/model_meta.json'],
      ['Frontend', source + '/tree/master/frontend'],
      ['Backend', source + '/tree/master/backend'],
    ],
  },
  {
    id: 'student-score-prediction',
    aliases: ['student', 'regression', 'score prediction'],
    name: 'Student Score Prediction',
    category: 'Regression',
    status: 'Developed model',
    brand: '#247579',
    original: '/projects/student-score-prediction',
    shortDescription: 'Study habits and estimated marks',
    fullDescription: student,
    problem: 'How do prior marks and study habits relate to exam scores?',
    audience:
      'Students and educators exploring associations. A prediction cannot establish cause or guarantee a grade.',
    features: ['Compare inputs', 'Inspect residual error'],
    technologies: ['Python', 'scikit-learn'],
    screenshots: [],
    architecture: [
      [
        'Inputs',
        'Collect study habits and past marks.',
        'Build a feature vector with hours, marks and practice papers.',
      ],
      [
        'Regression',
        'Fit a line across the observations.',
        'Estimate a coefficient per input plus an intercept.',
      ],
      [
        'Prediction',
        'Estimate a score.',
        'Sum the weighted inputs and intercept.',
      ],
      [
        'Evaluation',
        'Compare estimates to observed marks.',
        'R² compares residual sum of squares with target variance.',
      ],
    ],
    metrics: [['R²', '0.9869', 'Owner’s résumé · original model']],
    limitations: [
      'The local simulation uses synthetic observations. Its output cannot reproduce the original evaluation.',
    ],
    developmentHistory: [
      ['Question', 'Can study history help estimate scores?'],
      ['Implementation', 'Fit a linear model using scikit-learn.'],
      ['Evaluation', 'Reported R² in the résumé.'],
    ],
    links: [
      ['Repository', github + '/student-performance-prediction'],
      ['Interactive simulation', '/projects/student-score-prediction?demo=1'],
    ],
  },
]
export const config: {
  featuredProjectId: string
  presentationMode: 'gallery' | 'video'
  enableLivePreview: boolean
} = {
  featuredProjectId: 'gesturebridge',
  presentationMode: 'gallery',
  enableLivePreview: true,
}
export function projectFor(id = config.featuredProjectId) {
  const item = catalog.find((p) => p.id === id)
  if (!item) throw Error('Unknown featured project')
  return item
}
export const featured = projectFor()
export const routes=catalog.map(p=>'featured/'+p.id)
