/**
 * Unified Goal Data Source
 * Single source of truth for all goal-related data across the application.
 * Replaces: goals.js, goalWallData.js, checklists.js
 */

// ============================================
// CONSTANTS & CONFIGURATION
// ============================================

export const GOAL_CATEGORIES = [
  'All',
  'Tech',
  'Health',
  'Language',
  'Business',
  'Creative',
  'Other',
]

export const GOAL_SORT_OPTIONS = [
  'Trending',
  'Newest',
  'Most Active',
]

export const GOAL_VISIBILITY = ['public', 'private']

export const GOAL_STATUSES = ['upcoming', 'active', 'completed']

// Category label mapping for display
export const CATEGORY_LABELS = {
  Tech: 'ACTIVE GOAL · TECH',
  Health: 'ACTIVE GOAL · HEALTH',
  Language: 'DAILY PRACTICE · LANGUAGE',
  Business: 'BUILD IN PUBLIC · BUSINESS',
  Creative: 'STEADY PACE · CREATIVE',
  Other: 'ACTIVE GOAL',
}

// Badge tone mapping
export const BADGE_TONES = {
  indigo: 'bg-light-surface border-hairline text-electric-indigo-hover',
  mint: 'bg-mint-fill text-mint-text',
  blush: 'bg-blush-fill text-blush-text',
  amber: 'bg-amber-100 text-amber-700',
}

// Image URLs by category - using Unsplash source for thematic images
export const CATEGORY_IMAGES = {
  tech: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop&crop=entropy',
  language: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&h=400&fit=crop&crop=entropy',
  health: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600&h=400&fit=crop&crop=entropy',
  business: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop&crop=entropy',
  creative: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop&crop=entropy',
  other: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop&crop=entropy',
}

// ============================================
// TYPE DEFINITIONS (JSDoc for IDE support)
// ============================================

/**
 * @typedef {Object} GoalPlanStep
 * @property {string} id
 * @property {string} text
 */

/**
 * @typedef {Object} GoalPlanMonth
 * @property {string} id
 * @property {number} number
 * @property {string} title
 * @property {GoalPlanStep[]} tasks
 * @property {GoalPlanStep[]} quizzes
 * @property {GoalPlanStep[]} projects
 * @property {string} description
 * @property {string} status - 'upcoming' | 'active' | 'completed'
 */

/**
 * @typedef {Object} Goal
 * @property {string} id
 * @property {string} name - Display name (e.g., "Kwame · AI Engineer")
 * @property {string} handle - Username handle (e.g., "@kwame_dev")
 * @property {string} image - Image URL
 * @property {string} alt - Alt text for image
 * @property {string} badge - Progress badge (e.g., "60% · M3/6")
 * @property {string} badgeTone - CSS class for badge styling
 * @property {string} category - Category key (e.g., "Tech")
 * @property {string} categoryLabel - Display label (e.g., "ACTIVE GOAL · TECH")
 * @property {string} goalTitle - Goal title (e.g., "Become an AI Engineer")
 * @property {string} author - Author display name
 * @property {number} durationMonths - Total goal duration in months
 * @property {number} currentMonth - Current month on the goal timeline (1-based)
 * @property {number} [currentWeek] - Current week on the goal timeline (1-based, overall)
 * @property {number} progress - Progress percentage (0-100)
 * @property {number} likes - Number of likes
 * @property {'public'|'private'} visibility
 * @property {Object} plan - Full plan with title and steps
 * @property {string} plan.title
 * @property {string[]} plan.steps
 * @property {number} totalTasks - Total number of tasks across all months
 * @property {boolean} featured - Whether this is a featured goal
 * @property {string} tilt - CSS transform for card tilt effect
 * @property {string} [handle] - Optional handle for GoalWall compatibility
 */

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Generate a unique ID
 */
function uid(prefix = 'goal') {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Get image URL for a category
 */
function getCategoryImage(category) {
  const cat = String(category).toLowerCase()
  if (cat.includes('tech')) return CATEGORY_IMAGES.tech
  if (cat.includes('language')) return CATEGORY_IMAGES.language
  if (cat.includes('health')) return CATEGORY_IMAGES.health
  if (cat.includes('business')) return CATEGORY_IMAGES.business
  if (cat.includes('creative')) return CATEGORY_IMAGES.creative
  return CATEGORY_IMAGES.other
}

/**
 * Get badge tone for a category
 */
function getBadgeTone(category) {
  const cat = String(category).toLowerCase()
  if (cat.includes('health') || cat.includes('creative')) return BADGE_TONES.blush
  if (cat.includes('language')) return BADGE_TONES.mint
  return BADGE_TONES.indigo
}

/**
 * Get category label for display
 */
function getCategoryLabel(category) {
  return CATEGORY_LABELS[category] || CATEGORY_LABELS.Other
}

/**
 * Create a plan object from months array
 */
function createPlan(title, months) {
  return {
    title,
    steps: months.flatMap((month) => [
      `Month ${month.number}: ${month.title}`,
      ...(month.tasks || []).map((t) => `Task: ${t.text}`),
      ...(month.quizzes || []).map((q) => `Quiz: ${q.text}`),
      ...(month.projects || []).map((p) => `Project: ${p.text}`),
    ]),
  }
}

/**
 * Count total tasks across all months
 */
function countTotalTasks(months) {
  return months.reduce(
    (sum, month) =>
      sum +
      (month.tasks?.length || 0) +
      (month.quizzes?.length || 0) +
      (month.projects?.length || 0),
    0
  )
}

// ============================================
// CORE GOAL DATA
// ============================================

/**
 * Base goal definitions - single source of truth
 * All other goal representations derive from this
 */
const BASE_GOALS = [
  {
    id: 'g1',
    name: 'Kwame · AI Engineer',
    handle: '@kwame_dev',
    category: 'Tech',
    goalTitle: 'Become an AI Engineer',
    months: 6,
    currentMonth: 3,
    progress: 60,
    likes: 24,
    visibility: 'public',
    featured: false,
    tilt: 'lg:-rotate-2',
    monthsData: [
      { number: 1, title: 'Python fundamentals and Git basics', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 2, title: 'Data structures and small scripts', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 3, title: 'Build a CLI calculator', status: 'active', tasks: [{ text: 'Build a CLI calculator' }], quizzes: [], projects: [] },
      { number: 4, title: 'APIs and model integration', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 5, title: 'Ship one AI-powered project', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 6, title: 'Portfolio and interview prep', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
    ],
  },
  {
    id: 'g2',
    name: 'Ama · Fluent Twi',
    handle: '@ama_codes',
    category: 'Language',
    goalTitle: 'Speak Fluent Twi',
    months: 4,
    currentMonth: 2,
    progress: 80,
    likes: 41,
    visibility: 'public',
    featured: true,
    tilt: '',
    monthsData: [
      { number: 1, title: 'Core phrases and pronunciation', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 2, title: 'Daily 20-min speaking drills', status: 'active', tasks: [{ text: 'Complete 20-min Twi drill' }], quizzes: [], projects: [] },
      { number: 3, title: 'Conversation practice with native speakers', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 4, title: 'Real-life scenarios and fluency review', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
    ],
  },
  {
    id: 'g3',
    name: 'Kofi · Full-Stack',
    handle: '@kofi_studios',
    category: 'Tech',
    goalTitle: 'Ship Full-Stack Portfolio & Case Studies',
    months: 5,
    currentMonth: 4,
    progress: 90,
    likes: 58,
    visibility: 'public',
    featured: false,
    tilt: 'lg:rotate-2',
    monthsData: [
      { number: 1, title: 'Plan projects and design system', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 2, title: 'Build frontend case studies', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 3, title: 'Build backend APIs', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 4, title: 'Deploy API playground', status: 'active', tasks: [{ text: 'Deploy API playground' }], quizzes: [], projects: [] },
      { number: 5, title: 'Polish, write case studies, launch', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
    ],
  },
  {
    id: 'g4',
    name: 'Abena · Half Marathon',
    handle: '@abena_runs',
    category: 'Health',
    goalTitle: 'Run a Sub-2:10 Half Marathon',
    months: 5,
    currentMonth: 2,
    progress: 45,
    likes: 19,
    visibility: 'private',
    featured: false,
    tilt: '',
    monthsData: [
      { number: 1, title: 'Base mileage and mobility', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 2, title: 'Tempo runs and 10km pacing', status: 'active', tasks: [{ text: 'Complete 10km tempo run' }], quizzes: [], projects: [] },
      { number: 3, title: 'Interval speed work', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 4, title: 'Long-run endurance', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 5, title: 'Race taper and race day', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
    ],
  },
  {
    id: 'g5',
    name: 'Yaw · SaaS Builder',
    handle: '@yaw_builds',
    category: 'Business',
    goalTitle: 'Launch B2B SaaS Micro-Tool',
    months: 4,
    currentMonth: 3,
    progress: 70,
    likes: 33,
    visibility: 'public',
    featured: false,
    tilt: '',
    monthsData: [
      { number: 1, title: 'Validate problem and define MVP', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 2, title: 'Build core workflow', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 3, title: 'Ship onboarding & webhooks', status: 'active', tasks: [{ text: 'Ship onboarding & webhooks' }], quizzes: [], projects: [] },
      { number: 4, title: 'Beta launch and iterate', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
    ],
  },
  {
    id: 'g6',
    name: 'Efua · Design Systems',
    handle: '@efua_design',
    category: 'Creative',
    goalTitle: 'Master Editorial & UI Systems',
    months: 3,
    currentMonth: 1,
    progress: 35,
    likes: 16,
    visibility: 'private',
    featured: false,
    tilt: '',
    monthsData: [
      { number: 1, title: 'Build spacing & color tokens', status: 'active', tasks: [{ text: 'Build spacing & color tokens' }], quizzes: [], projects: [] },
      { number: 2, title: 'Typography, components, and layout rules', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 3, title: 'Document system and publish portfolio', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
    ],
  },
]

// Additional goals for "Load more" functionality
const MORE_BASE_GOALS = [
  {
    id: 'g7',
    name: 'Nia · Technical Writing',
    handle: '@nia_writes',
    category: 'Creative',
    goalTitle: 'Publish 12 Technical Essays',
    months: 6,
    currentMonth: 2,
    progress: 55,
    likes: 12,
    visibility: 'public',
    featured: false,
    tilt: '',
    monthsData: [
      { number: 1, title: 'Pick topics and publishing cadence', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 2, title: 'Draft and outline essays', status: 'active', tasks: [{ text: 'Draft essay outline' }], quizzes: [], projects: [] },
      { number: 3, title: 'Write and publish biweekly', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 4, title: 'Write and publish biweekly', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 5, title: 'Write and publish biweekly', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 6, title: 'Review metrics and compile best pieces', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
    ],
  },
  {
    id: 'g8',
    name: 'Kojo · Data Engineering',
    handle: '@kojo_data',
    category: 'Tech',
    goalTitle: 'Break Into Data Engineering',
    months: 5,
    currentMonth: 1,
    progress: 25,
    likes: 8,
    visibility: 'public',
    featured: false,
    tilt: '',
    monthsData: [
      { number: 1, title: 'SQL, Python, and local Airflow stack', status: 'active', tasks: [{ text: 'Set up local Airflow stack' }], quizzes: [], projects: [] },
      { number: 2, title: 'ETL pipelines', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 3, title: 'Warehousing and modeling', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 4, title: 'Orchestration and monitoring', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
      { number: 5, title: 'Capstone pipeline and portfolio', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
    ],
  },
  {
    id: 'g9',
    name: 'Esi · Strength Habit',
    handle: '@esi_fit',
    category: 'Health',
    goalTitle: 'Build a Consistent Strength Habit',
    months: 4,
    currentMonth: 3,
    progress: 65,
    likes: 21,
    visibility: 'private',
    featured: false,
    tilt: '',
    monthsData: [
      { number: 1, title: 'Learn form and baseline routine', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 2, title: '2 sessions/week consistency', status: 'completed', tasks: [], quizzes: [], projects: [] },
      { number: 3, title: 'Log 3 strength sessions weekly', status: 'active', tasks: [{ text: 'Log 3 strength sessions' }], quizzes: [], projects: [] },
      { number: 4, title: 'Progressive overload and maintenance plan', status: 'upcoming', tasks: [], quizzes: [], projects: [] },
    ],
  },
]

// ============================================
// DERIVED DATA - Generated from base goals
// ============================================

/**
 * Transform base goal to GoalWall format (for GoalWall component)
 */
function toGoalWallFormat(goal) {
  const currentMonth = goal.monthsData[goal.currentMonth - 1]
  const totalTasks = countTotalTasks(goal.monthsData)
  const monthsCompleted = goal.monthsData.filter(m => m.status === 'completed').length

  return {
    id: goal.id,
    name: goal.name,
    author: goal.name,
    handle: goal.handle,
    image: getCategoryImage(goal.category),
    alt: `${goal.name} working on ${goal.goalTitle}`,
    badge: `M${goal.currentMonth}/${goal.months}`,
    badgeTone: getBadgeTone(goal.category),
    category: goal.category,
    categoryLabel: getCategoryLabel(goal.category),
    goalTitle: goal.goalTitle,
    summary: currentMonth?.title ? `Month ${goal.currentMonth}: ${currentMonth.title}` : goal.goalTitle,
    durationMonths: goal.months,
    currentMonth: goal.currentMonth,
    progress: goal.progress,
    likes: goal.likes,
    visibility: goal.visibility,
    featured: goal.featured,
    tilt: goal.tilt,
    plan: createPlan(goal.goalTitle, goal.monthsData),
    totalTasks,
    monthsCompleted,
  }
}

/**
 * Transform base goal to Home/Featured format (for GoalCard in Hero)
 */
function toFeaturedFormat(goal) {
  return {
    id: goal.id,
    image: getCategoryImage(goal.category),
    alt: `Cartoon illustration of ${goal.name.split(' · ')[0]} coding on a laptop`,
    badge: `M${goal.currentMonth}/${goal.months}`,
    badgeTone: getBadgeTone(goal.category),
    category: getCategoryLabel(goal.category),
    name: goal.name,
    author: goal.name,
    goalTitle: goal.goalTitle,
    progress: goal.progress,
    durationMonths: goal.months,
    currentMonth: goal.currentMonth,
    visibility: goal.visibility,
    tilt: goal.tilt,
    featured: goal.featured,
  }
}

/**
 * Transform base goal to ChecklistPage format
 */
function toChecklistFormat(goal) {
  return {
    id: `goal-${goal.category.toLowerCase().replace(/\s+/g, '-')}`,
    title: goal.goalTitle,
    badge: `${goal.months} months · Beginner`,
    meta: `${goal.monthsData.filter(m => m.status === 'completed').reduce((sum, m) => sum + (m.tasks?.length || 0) + (m.quizzes?.length || 0) + (m.projects?.length || 0), 0)} of ${countTotalTasks(goal.monthsData)} monthly milestones completed · Daily WhatsApp check-in at 08:30 AM`,
    progress: goal.progress,
    months: goal.monthsData.map(m => ({
      id: `month-${m.number}`,
      number: m.number,
      title: `Month ${m.number} · ${m.title}`,
      meta: m.status === 'completed' 
        ? `${(m.tasks?.length || 0) + (m.quizzes?.length || 0) + (m.projects?.length || 0)} / ${(m.tasks?.length || 0) + (m.quizzes?.length || 0) + (m.projects?.length || 0)} items finished`
        : m.status === 'active'
        ? `Current focus · ${(m.tasks?.length || 0)} of ${(m.tasks?.length || 0) + (m.quizzes?.length || 0) + (m.projects?.length || 0)} items completed`
        : 'Up next',
      status: m.status,
      description: m.title,
      tasks: [
        ...(m.tasks || []).map((t, i) => ({ id: `m${m.number}-t${i+1}`, type: 'task', title: `Task ${i+1} · ${t.text}`, duration: '45m', completed: m.status === 'completed' })),
        ...(m.quizzes || []).map((q, i) => ({ id: `m${m.number}-q${i+1}`, type: 'quiz', title: `Quiz · ${q.text}`, duration: null, completed: m.status === 'completed' })),
        ...(m.projects || []).map((p, i) => ({ id: `m${m.number}-p${i+1}`, type: 'project', title: `Project · ${p.text}`, duration: null, completed: m.status === 'completed' })),
      ],
    })),
  }
}

// ============================================
// EXPORTED DATA ARRAYS
// ============================================

// GoalWall format (used by GoalWall.jsx and GoalWallPage.jsx)
export const GOAL_WALL_GOALS = BASE_GOALS.map(toGoalWallFormat)
export const MORE_GOAL_WALL_GOALS = MORE_BASE_GOALS.map(toGoalWallFormat)

// Featured goals (first 3 for hero section)
export const FEATURED_GOALS = BASE_GOALS.slice(0, 3).map(toFeaturedFormat)

// All goals combined for filtering
export const ALL_GOAL_WALL_GOALS = [...GOAL_WALL_GOALS, ...MORE_GOAL_WALL_GOALS]

// Goal Wall stats
export const GOAL_WALL_STATS = {
  activeGoals: ALL_GOAL_WALL_GOALS.length,
  weeklyCheckinsPercent: 84,
}

// Categories for filtering
export const CATEGORIES = GOAL_CATEGORIES
export const SORT_OPTIONS = GOAL_SORT_OPTIONS

// For backwards compatibility with checklists page
export const CHECKLIST_GOAL = toChecklistFormat(BASE_GOALS[0]) // AI Engineer as default
export const CHECKLIST_MONTHS = toChecklistFormat(BASE_GOALS[0]).months

// Community streaks
export const TOP_STREAKS = [
  { id: 's1', name: 'Kofi', avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent('Kofi')}&background=EAE8FF&color=5B4BFF&bold=true&size=128&rounded=true`, days: 24, tone: 'mint' },
  { id: 's2', name: 'Ama', avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent('Ama')}&background=E6F7F0&color=1B7D57&bold=true&size=128&rounded=true`, days: 19, tone: 'mint' },
  { id: 's3', name: 'Yaw', avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent('Yaw')}&background=EAE8FF&color=242145&bold=true&size=128&rounded=true`, days: 15, tone: 'lavender' },
]

// Live check-ins
export const LIVE_CHECKINS = [
  { id: 'c1', name: 'Ama', text: 'finished a 20-minute Twi drill.', meta: '2m ago · Fluent Twi' },
  { id: 'c2', name: 'Kofi', text: 'deployed the API playground.', meta: '9m ago · Full-Stack' },
  { id: 'c3', name: 'Kwame', text: 'passed the Month 2 quiz.', meta: '18m ago · AI Engineer' },
]

// Helper to get goal by ID
export function getGoalById(id) {
  return [...BASE_GOALS, ...MORE_BASE_GOALS].find(g => g.id === id)
}

// Helper to create a goal from user input (for created goals)
export function createGoalFromUserData(userData) {
  const { goalTitle, category, duration, level, plan } = userData
  const monthsData = plan?.map((month, index) => ({
    number: index + 1,
    title: month.title || `Month ${index + 1}`,
    status: index === 0 ? 'active' : 'upcoming',
    tasks: month.tasks?.map(t => ({ text: t.text })) || [],
    quizzes: month.quizzes?.map(q => ({ text: q.text })) || [],
    projects: month.projects?.map(p => ({ text: p.text })) || [],
  })) || []

  const baseGoal = {
    id: `created-${Date.now()}`,
    name: `You · ${goalTitle}`,
    handle: '@you',
    category,
    goalTitle,
    months: duration || monthsData.length || plan?.length,
    currentMonth: 1,
    progress: 0,
    likes: 0,
    visibility: userData.visibility || 'public',
    featured: false,
    tilt: '',
    monthsData,
  }

  return toGoalWallFormat(baseGoal)
}

// Constants for other pages
export const TITLE_SUGGESTIONS = [
  'Become an AI Engineer',
  'Master TypeScript',
  'Run a half marathon',
  'Learn conversational Japanese',
  'Ship a SaaS product',
]

export const VAGUE_PHRASES = ['get better', 'learn stuff', 'be good', 'improve', 'get fit']

export const TEMPLATES = [
  { title: 'Become an AI Engineer', category: 'Tech', duration: 6, level: 'Beginner', outcome: 'Build and deploy 3 real AI projects', icon: 'Target' },
  { title: 'Speak Fluent Twi', category: 'Language', duration: 4, level: 'Beginner', outcome: 'Hold natural everyday conversations', icon: 'Sparkles' },
  { title: 'Run a Half Marathon', category: 'Health', duration: 6, level: 'Intermediate', outcome: 'Complete 21 km safely', icon: 'Gauge' },
]

export const LEVELS = [
  { id: 'Beginner', icon: 'CircleDot', desc: 'Starting from zero — assume no prior knowledge.' },
  { id: 'Intermediate', icon: 'TrendingUp', desc: 'Know the basics — ready to build real things.' },
  { id: 'Advanced', icon: 'Rocket', desc: 'Comfortable — push toward mastery & depth.' },
]

export const TIMEFRAME_PRESETS = [3, 6, 9, 12]