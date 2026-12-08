export const GOAL_WALL_STATS = { activeGoals: 1240, weeklyCheckinsPercent: 84 };
export const CATEGORIES = ['All', 'Tech', 'Health', 'Language', 'Business', 'Creative', 'Other'];
export const SORT_OPTIONS = ['Trending', 'Newest', 'Most Active'];

const IMG = {
  tech: 'https://placehold.co/600x400/EAE8FF/5B4BFF.png?text=Tech+Goal&font=source-sans-pro',
  language: 'https://placehold.co/600x400/E6F7F0/1B7D57.png?text=Language+Goal&font=source-sans-pro',
  health: 'https://placehold.co/600x400/FCE8EE/B83B5E.png?text=Health+Goal&font=source-sans-pro',
  business: 'https://placehold.co/600x400/EAE8FF/242145.png?text=Business+Goal&font=source-sans-pro',
  creative: 'https://placehold.co/600x400/FCE8EE/5B4BFF.png?text=Creative+Goal&font=source-sans-pro',
};
const TONE = { indigo: 'bg-light-surface border-hairline text-electric-indigo-hover', mint: 'bg-mint-fill text-mint-text', blush: 'bg-blush-fill text-blush-text' };

const plan = (title, steps) => ({ title, steps });

export const GOALS = [
  { id: 'g1', name: 'Kwame · AI Engineer', handle: '@kwame_dev', image: IMG.tech, alt: 'Kwame working on an AI engineering goal', badge: '60% · M3/6', badgeTone: TONE.indigo, category: 'Tech', categoryLabel: 'ACTIVE GOAL · TECH', goalTitle: 'Become an AI Engineer', task: 'Current task: Build a CLI calculator · 60% complete', progress: 60, likes: 24, visibility: 'public', plan: plan('Become an AI Engineer', ['Month 1: Python fundamentals and Git basics', 'Month 2: Data structures and small scripts', 'Month 3: Build a CLI calculator (current)', 'Month 4: APIs and model integration', 'Month 5: Ship one AI-powered project', 'Month 6: Portfolio and interview prep']) },
  { id: 'g2', name: 'Ama · Fluent Twi', handle: '@ama_codes', image: IMG.language, alt: 'Ama practicing Twi language drills', badge: '80% · M2/4', badgeTone: TONE.mint, category: 'Language', categoryLabel: 'DAILY PRACTICE · LANGUAGE', goalTitle: 'Speak Fluent Twi', task: 'Current task: Complete 20-min Twi drill · 80% complete', progress: 80, likes: 41, visibility: 'public', plan: plan('Speak Fluent Twi', ['Month 1: Core phrases and pronunciation', 'Month 2: Daily 20-min speaking drills (current)', 'Month 3: Conversation practice with native speakers', 'Month 4: Real-life scenarios and fluency review']) },
  { id: 'g3', name: 'Kofi · Full-Stack', handle: '@kofi_studios', image: IMG.tech, alt: 'Kofi building a full-stack portfolio', badge: '90% · M4/5', badgeTone: TONE.indigo, category: 'Tech', categoryLabel: 'STEADY PACE · TECH', goalTitle: 'Ship Full-Stack Portfolio & Case Studies', task: 'Current task: Deploy API playground · 90% complete', progress: 90, likes: 58, visibility: 'public', plan: plan('Ship Full-Stack Portfolio & Case Studies', ['Month 1: Plan projects and design system', 'Month 2: Build frontend case studies', 'Month 3: Build backend APIs', 'Month 4: Deploy API playground (current)', 'Month 5: Polish, write case studies, launch']) },
  { id: 'g4', name: 'Abena · Half Marathon', handle: '@abena_runs', image: IMG.health, alt: 'Abena training for a half marathon', badge: '45% · M2/5', badgeTone: TONE.blush, category: 'Health', categoryLabel: 'ACTIVE GOAL · HEALTH', goalTitle: 'Run a Sub-2:10 Half Marathon', task: 'Current task: Complete 10km tempo run · 45% complete', progress: 45, likes: 19, visibility: 'private', plan: plan('Run a Sub-2:10 Half Marathon', ['Month 1: Base mileage and mobility', 'Month 2: Tempo runs and 10km pacing (current)', 'Month 3: Interval speed work', 'Month 4: Long-run endurance', 'Month 5: Race taper and race day']) },
  { id: 'g5', name: 'Yaw · SaaS Builder', handle: '@yaw_builds', image: IMG.business, alt: 'Yaw shipping a B2B SaaS micro-tool', badge: '70% · M3/4', badgeTone: TONE.indigo, category: 'Business', categoryLabel: 'BUILD IN PUBLIC · BUSINESS', goalTitle: 'Launch B2B SaaS Micro-Tool', task: 'Current task: Ship onboarding & webhooks · 70% complete', progress: 70, likes: 33, visibility: 'public', plan: plan('Launch B2B SaaS Micro-Tool', ['Month 1: Validate problem and define MVP', 'Month 2: Build core workflow', 'Month 3: Ship onboarding & webhooks (current)', 'Month 4: Beta launch and iterate']) },
  { id: 'g6', name: 'Efua · Design Systems', handle: '@efua_design', image: IMG.creative, alt: 'Efua mastering editorial and UI systems', badge: '35% · M1/3', badgeTone: TONE.blush, category: 'Creative', categoryLabel: 'STEADY PACE · CREATIVE', goalTitle: 'Master Editorial & UI Systems', task: 'Current task: Build spacing & color tokens · 35% complete', progress: 35, likes: 16, visibility: 'private', plan: plan('Master Editorial & UI Systems', ['Month 1: Build spacing & color tokens (current)', 'Month 2: Typography, components, and layout rules', 'Month 3: Document system and publish portfolio']) },
];

export const MORE_GOALS = [
  { id: 'g7', name: 'Nia · Technical Writing', handle: '@nia_writes', image: IMG.creative, alt: 'Nia writing technical essays', badge: '55% · M2/6', badgeTone: TONE.indigo, category: 'Creative', categoryLabel: 'ACTIVE GOAL · CREATIVE', goalTitle: 'Publish 12 Technical Essays', task: 'Current task: Draft essay outline · 55% complete', progress: 55, likes: 12, visibility: 'public', plan: plan('Publish 12 Technical Essays', ['Month 1: Pick topics and publishing cadence', 'Month 2: Draft and outline essays (current)', 'Month 3-5: Write and publish biweekly', 'Month 6: Review metrics and compile best pieces']) },
  { id: 'g8', name: 'Kojo · Data Engineering', handle: '@kojo_data', image: IMG.tech, alt: 'Kojo learning data engineering', badge: '25% · M1/5', badgeTone: TONE.mint, category: 'Tech', categoryLabel: 'ACTIVE GOAL · TECH', goalTitle: 'Break Into Data Engineering', task: 'Current task: Set up local Airflow stack · 25% complete', progress: 25, likes: 8, visibility: 'public', plan: plan('Break Into Data Engineering', ['Month 1: SQL, Python, and local Airflow stack (current)', 'Month 2: ETL pipelines', 'Month 3: Warehousing and modeling', 'Month 4: Orchestration and monitoring', 'Month 5: Capstone pipeline and portfolio']) },
  { id: 'g9', name: 'Esi · Strength Habit', handle: '@esi_fit', image: IMG.health, alt: 'Esi building a strength habit', badge: '65% · M3/4', badgeTone: TONE.blush, category: 'Health', categoryLabel: 'DAILY PRACTICE · HEALTH', goalTitle: 'Build a Consistent Strength Habit', task: 'Current task: Log 3 strength sessions · 65% complete', progress: 65, likes: 21, visibility: 'private', plan: plan('Build a Consistent Strength Habit', ['Month 1: Learn form and baseline routine', 'Month 2: 2 sessions/week consistency', 'Month 3: Log 3 strength sessions weekly (current)', 'Month 4: Progressive overload and maintenance plan']) },
];

const avatar = (name, bg, color) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${bg}&color=${color}&bold=true&size=96`;

export const TOP_STREAKS = [
  { id: 's1', name: 'Kofi', avatar: avatar('Kofi', 'EAE8FF', '5B4BFF'), days: 24, tone: 'mint' },
  { id: 's2', name: 'Ama', avatar: avatar('Ama', 'E6F7F0', '1B7D57'), days: 19, tone: 'mint' },
  { id: 's3', name: 'Yaw', avatar: avatar('Yaw', 'EAE8FF', '242145'), days: 15, tone: 'lavender' },
];

export const LIVE_CHECKINS = [
  { id: 'c1', name: 'Ama', text: 'finished a 20-minute Twi drill.', meta: '2m ago · Fluent Twi' },
  { id: 'c2', name: 'Kofi', text: 'deployed the API playground.', meta: '9m ago · Full-Stack' },
  { id: 'c3', name: 'Kwame', text: 'passed the Month 2 quiz.', meta: '18m ago · AI Engineer' },
];
