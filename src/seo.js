// Public search metadata shared by the static build and client router.
export const origin = 'https://shivam-island.pages.dev'
export const siteName = 'Shivam Verma | AI/ML Island'
export const description = 'Explore Shivam Verma’s AI/ML Island, an interactive 3D portfolio of machine learning, data science, computer vision, GestureBridge, research experiments and AI games.'
export const primary = {
  '/': ['Shivam Island | Shivam Verma’s Interactive AI/ML Portfolio', description],
  '/quick': ['Shivam Verma | AI/ML Island – Quick Portfolio', 'Read Shivam Verma’s AI/ML Island portfolio, including education, AI/ML experience, projects, skills and résumé.'],
  '/about': ['About Shivam Verma | AI/ML Island', 'Meet Shivam Verma, a Computer Science student in Mumbai working on machine learning, computer vision and accessible AI.'],
  '/projects': ['Machine Learning Projects | Shivam Verma – AI/ML Island', 'Explore GestureBridge sign language recognition, student score prediction and Shivam Verma’s AI/ML projects.'],
  '/featured': ['Featured Project Pavilion | Shivam Verma – AI/ML Island', 'Explore the flagship project GestureBridge, a sign language communication prototype using MediaPipe and PyTorch.'],
  '/projects/gesturebridge': ['GestureBridge | Shivam Verma – AI/ML Island', 'Explore GestureBridge, a sign language recognition and communication prototype using MediaPipe, PyTorch and video playback.'],
  '/projects/student-score-prediction': ['Student Score Prediction | Shivam Verma – AI/ML Island', 'Explore a Python and scikit-learn linear regression project estimating student scores from study habits and previous marks.'],
  '/innovation': ['Innovation Foundry | Shivam Verma – AI/ML Island', 'Explore public research concepts, AI experiments, engineering notes and prototypes in Shivam Verma’s Innovation Foundry.'],
  '/arena': ['Underground AI Arena | Shivam Verma – AI/ML Island', 'Play interactive AI experiments on Shivam Verma’s island: robot navigation, evolution, digit recognition, racing and swarm intelligence.'],
  '/skills': ['Technical Skills | Shivam Verma – AI/ML Island', 'Explore Shivam Verma’s Python, PyTorch, scikit-learn, SQL, data visualization and software development skills.'],
  '/education': ['Education & Certifications | Shivam Verma – AI/ML Island', 'B.Sc. Computer Science at University of Mumbai and Google Data Analytics Professional Certificate.'],
  '/experience': ['AI/ML Engineering Experience | Shivam Verma – AI/ML Island', 'Explore Shivam Verma’s AI/ML engineering internship experience in model integration, debugging and deployment evaluation.'],
  '/resume': ['Résumé | Shivam Verma – AI/ML Island', 'Explore and download Shivam Verma’s résumé and AI/ML engineering career profile.'],
  '/contact': ['Contact Shivam Verma | AI/ML Island', 'Connect with Shivam Verma on GitHub and LinkedIn to discuss machine learning, research and software projects.'],
}
export const aliases = {
  '/island': '/',
  '/featured/gesturebridge': '/projects/gesturebridge',
  '/featured/student-score-prediction': '/projects/student-score-prediction',
  '/data-science': '/innovation',
  '/playground': '/arena',
  '/innovation/camera-lock': '/innovation/failures',
  '/innovation/signal-bench': '/innovation/experiments',
  '/innovation/signer-transfer': '/innovation/research',
  '/innovation/hold-time': '/innovation/ideas',
  '/innovation/gesture-prototype': '/innovation/prototypes',
}
export function metadata(path, name = '', summary = '') {
  const route = path.replace(/\/$/, '') || '/'
  const canonical = aliases[route] || route
  const [title, desc] = primary[canonical] || [
    (name || 'Explore the Island') + ' | Shivam Verma – AI/ML Island',
    summary || 'Explore this destination in Shivam Verma’s interactive AI/ML portfolio.',
  ]
  return { title, description: desc, canonical: origin + canonical + (canonical === '/' ? '' : '/'), indexable: !['/settings', '/menu', '/map'].includes(route) }
}
