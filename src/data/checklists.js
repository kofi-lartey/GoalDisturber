export const checklistGoal = {
  id: 'goal-ai-engineer',
  title: 'Become an AI Engineer',
  badge: '6 months · Beginner',
  meta: '13 of 30 monthly milestones completed · Daily WhatsApp check-in at 08:30 AM',
  progress: 42,
}

export const checklistMonths = [
  {
    id: 'month-1',
    number: 1,
    title: 'Month 1 · Python & Math Foundations',
    meta: '5 / 5 items finished',
    status: 'completed',
    tasks: [],
    description: 'Build Python fundamentals, mathematics intuition, and a reliable local workflow.',
  },
  {
    id: 'month-2',
    number: 2,
    title: 'Month 2 · Data Pipelines & FastAPI',
    meta: '5 / 5 items finished',
    status: 'completed',
    tasks: [],
    description: 'Turn raw data into dependable APIs and production-ready pipelines.',
  },
  {
    id: 'month-3',
    number: 3,
    title: 'Month 3 · CLI Tools & LLM Prompting',
    meta: 'Current focus · 3 of 5 items completed',
    status: 'active',
    description: 'Create practical CLI tools and learn to communicate effectively with language models.',
    tasks: [
      { id: 'm3-t1', type: 'task', title: 'Task 1 · Explain lists vs tuples in Python', duration: '45m', completed: true },
      { id: 'm3-t2', type: 'task', title: 'Task 2 · Parse structured JSON from LLM API', duration: '60m', completed: true },
      { id: 'm3-t3', type: 'task', title: 'Task 3 · Build REST API wrapper with retries', duration: '90m', completed: false },
      { id: 'm3-q1', type: 'quiz', title: 'Quiz · Prompt engineering & token limits check', duration: null, completed: true },
      { id: 'm3-p1', type: 'project', title: 'Project · Build a CLI calculator with unit tests', duration: null, completed: false },
    ],
  },
  {
    id: 'month-4',
    number: 4,
    title: 'Month 4 · Embeddings & Vector Search (RAG)',
    meta: 'Up next',
    status: 'upcoming',
    tasks: [],
    description: 'Search information semantically with embeddings and build retrieval-augmented systems.',
  },
  {
    id: 'month-5',
    number: 5,
    title: 'Month 5 · Model Fine-Tuning & Evaluation',
    meta: 'Up next',
    status: 'upcoming',
    tasks: [],
    description: 'Fine-tune models and measure quality with repeatable evaluation workflows.',
  },
  {
    id: 'month-6',
    number: 6,
    title: 'Month 6 · MLOps & Deployment',
    meta: 'Up next',
    status: 'upcoming',
    tasks: [],
    description: 'Package, deploy, monitor, and maintain AI applications end to end.',
  },
]

export const initiallyCompleted = new Set(
  checklistMonths
    .flatMap((m) => m.tasks.filter((t) => t.completed).map((t) => t.id))
)
