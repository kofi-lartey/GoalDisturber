import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Trophy, Target, CheckCircle2, ArrowRight, Sparkles, Clock } from 'lucide-react'
import { Sidebar, TopNav } from '../components/dashboard'
import { Link, useSearchParams } from 'react-router-dom'

const MotionLink = motion.create(Link)
import { useTheme } from '../context/ThemeContext'
import { curricula } from '../data/curriculum.ai-ml'
import { useCurriculumProgress } from '../hooks/useCurriculumProgress'
import { useResolvedCurriculum } from '../hooks/useResolvedCurriculum'
import { ProgressBar, ProgressRing, StatPill } from '../components/curriculum/Progress'
import { getSavedCurriculum, SAVED_CURRICULUM_ID } from '../utils/savedCurriculum'

export default function CurriculumOverviewPage({ curriculumId: curriculumIdProp }) {
  const { isDark } = useTheme()
  const [searchParams] = useSearchParams()
  const curriculumId = curriculumIdProp || searchParams.get('curriculum') || ''

  const savedCurriculum = useMemo(() => getSavedCurriculum(), [])
  // Handles all three kinds of ?curriculum= value: 'saved', a static demo id,
  // and a backend goal _id (fetched via GET /goals/:id). See useResolvedCurriculum.
  const { curriculum, loading: curriculumLoading, error: curriculumError, isDbGoal, goalId } = useResolvedCurriculum(curriculumId)
  const { monthProgress, curriculumProgress } = useCurriculumProgress(curriculum || { id: 'none', months: [] }, isDbGoal ? goalId : null)
  const overall = curriculum ? curriculumProgress(curriculum) : { total: 0, done: 0, pct: 0, rewards: 0, rewardsTotal: 0, monthsDone: 0, monthsTotal: 0 }

  const nextMonth = useMemo(() => {
    if (!curriculum?.months?.length) return null
    return curriculum.months.find((m) => monthProgress(m).pct < 100) || curriculum.months[curriculum.months.length - 1]
  }, [monthProgress, curriculum])

  if (curriculumLoading) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-6">
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading your goal…</p>
        </div>
      </div>
    )
  }

  if (!curriculum) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-6">
          <h1 className="font-headline text-2xl font-semibold text-charcoal dark:text-dark-on-surface">Curriculum not found</h1>
          <p className="mt-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{curriculumError || 'This goal could not be found. Create and save a goal first, then open it here.'}</p>
          <Link to="/goals" className="mt-4 inline-flex items-center gap-2 rounded-full bg-electric-indigo px-4 py-2 font-headline text-label-sm text-white">Back to your goals</Link>
        </div>
      </div>
    )
  }

  return (
    <div className={`h-screen w-full flex flex-col lg:flex-row overflow-hidden bg-shell-surface dark:bg-dark-surface-variant text-charcoal dark:text-dark-on-surface font-body antialiased ${isDark ? 'dark' : ''}`} style={{ colorScheme: isDark ? 'dark' : 'light' }}>
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-y-auto">
        <div className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-5 flex flex-col gap-4">
        <TopNav />

        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <BookOpen className="h-4 w-4 text-electric-indigo" />
                <span>Learning path</span>
              </div>
              <h1 className="mt-2 font-headline text-2xl sm:text-3xl font-semibold text-charcoal dark:text-dark-on-surface">
                {curriculum.title}
                {curriculum.id !== SAVED_CURRICULUM_ID && !isDbGoal && <span className="ml-2 align-middle rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-headline uppercase tracking-wide text-amber-700">Demo</span>}
              </h1>
              <p className="mt-1 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{curriculum.subtitle}</p>
              <p className="mt-3 max-w-2xl text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Follow the roadmap month by month. Each month has 4 weekly blocks (Learn, Read, Task), a quiz, a monthly climax task, and a reward you unlock by shipping the climax.
              </p>
              {(savedCurriculum || curricula.length > 0) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {savedCurriculum && (
                    <Link to={`/curriculum?curriculum=${encodeURIComponent(SAVED_CURRICULUM_ID)}`} className={`rounded-full px-3 py-1.5 text-label-xs font-headline transition ${curriculumId === SAVED_CURRICULUM_ID || curriculum?.id === SAVED_CURRICULUM_ID ? 'bg-electric-indigo text-white' : 'border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-electric-indigo'}`}>
                      {savedCurriculum.title}
                    </Link>
                  )}
                  {curricula.map((c) => (
                    <Link key={c.id} to={`/curriculum?curriculum=${encodeURIComponent(c.id)}`} className={`rounded-full px-3 py-1.5 text-label-xs font-headline transition ${c.id === curriculum?.id ? 'bg-electric-indigo text-white' : 'border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-electric-indigo'}`}>
                      {c.title} <span className="opacity-70">(Demo)</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <ProgressRing value={overall.pct} size={72} stroke={7} />
              <div>
                <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{overall.pct}% complete</p>
                <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{overall.done}/{overall.total} items done</p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <ProgressBar value={overall.pct} size="lg" />
          </div>
        </motion.header>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatPill icon={CheckCircle2} label="Months completed" value={`${overall.monthsDone}/${overall.monthsTotal}`} tone="mint" />
          <StatPill icon={Target} label="Items completed" value={`${overall.done}/${overall.total}`} tone="indigo" />
          <StatPill icon={Trophy} label="Rewards unlocked" value={`${overall.rewards}/${overall.monthsTotal}`} tone="amber" />
          <StatPill icon={Clock} label="Current focus" value={`Month ${nextMonth.number}`} tone="indigo" />
        </div>

        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-title-md sm:text-title-lg text-charcoal dark:text-dark-on-surface">{curriculum.months.length}-month roadmap</h2>
              <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pick a month to open lessons, tasks, quiz, and climax.</p>
            </div>
            <Link to={`/curriculum-month?month=${nextMonth.id}&curriculum=${encodeURIComponent(curriculum.id)}`} className="inline-flex items-center gap-1.5 rounded-full bg-electric-indigo px-4 py-2 font-headline text-label-sm text-white hover:bg-electric-indigo-hover">
              Continue <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {curriculum.months.map((m, idx) => {
              const mp = monthProgress(m)
              const isActive = m.id === nextMonth.id && mp.pct < 100
              const isDone = mp.pct === 100
              return (
                <MotionLink
                  key={m.id}
                  to={`/curriculum-month?month=${m.id}&curriculum=${encodeURIComponent(curriculum.id)}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className={`group flex flex-col rounded-2xl border bg-light-surface dark:bg-dark-surface p-4 sm:p-5 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-lg ${isActive ? 'border-electric-indigo ring-1 ring-electric-indigo/30' : 'border-hairline dark:border-dark-outline'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-headline text-label-sm text-white ${isDone ? 'bg-emerald-500' : isActive ? 'bg-electric-indigo' : 'bg-slate-navy/70 dark:bg-dark-primary-container dark:text-dark-primary'}`}>
                        {isDone ? <CheckCircle2 className="h-5 w-5" /> : m.number}
                      </span>
                      <div className="min-w-0">
                        <p className="text-label-xs font-headline uppercase tracking-wider text-electric-indigo">Month {m.number}</p>
                        <h3 className="font-headline text-title-sm sm:text-title-md text-charcoal dark:text-dark-on-surface leading-snug line-clamp-2">{m.title}</h3>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-headline ${isDone ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : isActive ? 'bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary' : 'bg-shell-surface text-light-on-surface-variant dark:bg-dark-surface-variant dark:text-dark-on-surface-variant'}`}>
                      {isDone ? 'Completed' : isActive ? 'Current' : 'Upcoming'}
                    </span>
                  </div>

                  <p className="mt-3 text-label-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-3">{m.goal}</p>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-label-xs">
                      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Progress</span>
                      <span className="font-headline text-charcoal dark:text-dark-on-surface">{mp.done}/{mp.total}</span>
                    </div>
                    <ProgressBar value={mp.pct} />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-hairline dark:border-dark-outline pt-3">
                    <div className="flex items-center gap-1.5 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <Trophy className={`h-3.5 w-3.5 ${mp.rewardUnlocked ? 'text-amber-500' : ''}`} />
                      <span className="truncate">{mp.rewardUnlocked ? 'Reward unlocked' : 'Reward locked'}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-headline text-label-sm text-electric-indigo">
                      Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </MotionLink>
              )
            })}
          </div>
        </section>

        <div className="rounded-2xl border border-electric-indigo/20 bg-electric-indigo/[0.04] p-4 sm:p-5 flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-electric-indigo" />
          <div>
            <p className="font-headline text-title-sm text-charcoal dark:text-dark-on-surface">How progress works</p>
            <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Check off weekly Learn/Read/Task items, pass the quiz, then complete the Monthly Climax Task to unlock the reward. Progress is saved on this device.</p>
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}
