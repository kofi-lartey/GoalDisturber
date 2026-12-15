import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, AlertCircle, Bolt, Clock, Flame, ArrowRight, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useUserGoals } from '../hooks/useUserGoals'
import { useCurriculumProgress, monthItems } from '../hooks/useCurriculumProgress'
import { getSavedCurriculum } from '../utils/savedCurriculum'

function flattenFromCurriculum(cur, isDone, limit = 30) {
  const out = []
  if (!cur?.months) return out
  for (const month of cur.months) {
    for (const item of monthItems(month)) {
      if (!isDone(item.id)) {
        out.push({ id: item.id, title: item.title, type: item.type, durationMin: item.durationMin || 30, curriculumId: cur.id, curriculumTitle: cur.title, monthId: month.id, monthNumber: month.number, monthTitle: month.title })
        if (out.length >= limit) return out
      }
    }
  }
  return out
}

export default function TodayPage() {
  const { user } = useAuth()
  const name = user?.name?.split(/\s+/)[0] || 'there'
  const { goals: dbGoals, curricula: dbCurricula, loading, error, refresh } = useUserGoals()
  const savedCurriculum = useMemo(() => getSavedCurriculum(), [])
  const primaryCurriculum = savedCurriculum || dbCurricula[0] || null
  const activeCurriculum = primaryCurriculum || { id: 'none', title: 'No goal', months: [] }
  const { isDone, toggle, curriculumProgress } = useCurriculumProgress(activeCurriculum, primaryCurriculum?.isDbGoal ? primaryCurriculum.goalId : null)
  const [filter, setFilter] = useState('all')

  const goals = useMemo(() => {
    const list = []
    if (primaryCurriculum) list.push({ id: primaryCurriculum.id, title: primaryCurriculum.title })
    for (const cur of dbCurricula) {
      if (primaryCurriculum && (cur.title || '') === primaryCurriculum.title) continue
      list.push({ id: cur.id, title: cur.title || 'Goal' })
    }
    for (const g of dbGoals) {
      if (dbCurricula.some((cur) => cur.title === g.title)) continue
      list.push({ id: g._id || g.id, title: g.title || 'Goal' })
    }
    return list
  }, [dbGoals, dbCurricula, primaryCurriculum])

  const nextItems = useMemo(() => flattenFromCurriculum(primaryCurriculum, isDone, 30), [primaryCurriculum, isDone])
  const filtered = useMemo(() => (filter === 'all' ? nextItems : nextItems.filter((t) => t.curriculumId === filter)), [nextItems, filter])
  const todayTasks = filtered.slice(0, 6)
  const overdue = filtered.slice(6, 9)
  const overall = primaryCurriculum ? curriculumProgress(primaryCurriculum) : { pct: 0, done: 0, total: 0, monthsDone: 0, monthsTotal: 0 }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12 flex flex-col gap-8">
      <section aria-label="Today header and goal filters" className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Today&apos;s Checklist</h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })} · {filtered.length} pending items{primaryCurriculum ? ` for ${primaryCurriculum.title}` : ''}
          </p>
          {error && <p className="text-label-sm text-red-600">Could not load goals: {error}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Filter by goal" className="flex items-center gap-1 p-1 rounded-full bg-light-surface border border-hairline dark:border-dark-outline dark:bg-dark-surface">
            <button type="button" aria-selected={filter === 'all'} onClick={() => setFilter('all')} className={`px-3.5 py-1.5 rounded-full font-headline text-label-sm transition-colors ${filter === 'all' ? 'bg-electric-indigo text-white' : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant'}`}>All goals</button>
            {goals.slice(0, 3).map((g) => (
              <button key={g.id} type="button" aria-selected={filter === g.id} onClick={() => setFilter(g.id)} className={`px-3.5 py-1.5 rounded-full font-headline text-label-sm transition-colors ${filter === g.id ? 'bg-electric-indigo text-white' : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant'}`}>{g.title.split(' ')[0]}</button>
            ))}
          </div>
          <button type="button" onClick={refresh} className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-hairline dark:border-dark-outline text-label-sm text-light-on-surface-variant hover:text-charcoal"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</button>
          <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-soft-lavender text-light-on-primary-container font-headline tabular-nums">
            <Flame className="h-4 w-4 text-electric-indigo-hover" aria-hidden="true" />
            <span className="text-label-sm">{overall.monthsDone}/{overall.monthsTotal} months done</span>
          </span>
        </div>
      </section>

      <main className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 flex flex-col gap-6">
          {overdue.length > 0 && (
            <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4" aria-label="Needs attention">
              <header className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded bg-blush-fill text-blush-text flex items-center justify-center"><AlertCircle className="h-4 w-4" aria-hidden="true" /></span>
                  <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Needs attention</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-blush-fill text-blush-text font-headline text-label-sm tabular-nums">{overdue.length} queued</span>
                </div>
              </header>
              <div className="flex flex-col gap-2">
                {overdue.map((task) => (<TaskRow key={task.id} task={task} onToggle={() => toggle(task.id)} />))}
              </div>
            </motion.section>
          )}

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4" aria-label="Today priority queue">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded bg-soft-lavender text-electric-indigo-hover flex items-center justify-center"><Bolt className="h-4 w-4" aria-hidden="true" /></span>
                <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Priority Queue</h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-electric-indigo text-white font-headline text-label-sm tabular-nums">{todayTasks.length} tasks · {overall.pct}% overall</span>
            </header>
            <div className="flex flex-col gap-2">
              {loading && <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading your goals...</p>}
              {!loading && todayTasks.map((task, index) => (
                <motion.div key={task.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + index * 0.03 }}>
                  <TaskRow task={task} onToggle={() => toggle(task.id)} />
                </motion.div>
              ))}
              {!loading && todayTasks.length === 0 && (
                <div className="rounded-xl border border-dashed border-hairline dark:border-dark-outline p-8 text-center">
                  <CheckCircle className="mx-auto h-8 w-8 text-mint-text" />
                  <p className="mt-2 font-headline text-title-md text-charcoal dark:text-dark-on-surface">{primaryCurriculum ? 'All caught up' : `Welcome${name ? `, ${name}` : ''}`}</p>
                  <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{primaryCurriculum ? 'No pending tasks for this filter.' : 'Create a goal to generate your daily checklist.'}</p>
                  <Link to={primaryCurriculum ? '/goals' : '/describe'} className="mt-3 inline-flex items-center gap-1 font-headline text-label-sm text-electric-indigo hover:underline">{primaryCurriculum ? 'Open goals' : 'Create goal'} <ArrowRight className="h-3.5 w-3.5" /></Link>
                </div>
              )}
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded bg-mint-fill text-mint-text flex items-center justify-center"><CheckCircle className="h-4 w-4" aria-hidden="true" /></span>
                <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Progress</h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-mint-fill text-mint-text font-headline text-label-sm tabular-nums">{overall.done} completed</span>
            </header>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Completed items are tracked in your goal checklist. Open a goal to review or undo completions.</p>
            <Link to="/goals" className="inline-flex items-center gap-1 font-headline text-label-sm text-electric-indigo hover:underline">View goals <ArrowRight className="h-3.5 w-3.5" /></Link>
          </motion.section>
        </div>

        <aside aria-label="Daily focus and nudges" className="xl:col-span-4 flex flex-col gap-6">
          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-headline text-label-sm text-electric-indigo-hover">Daily Pace</span>
              <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Overall progress</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{overall.done} of {overall.total || 0} items done</p>
            </div>
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                <circle cx="32" cy="32" r="26" fill="none" stroke="#EAE8FF" strokeWidth="6" />
                <circle cx="32" cy="32" r="26" fill="none" stroke="#5B4BFF" strokeWidth="6" strokeLinecap="round" strokeDasharray="163.36" strokeDashoffset={`${163.36 * (1 - (overall.pct || 0) / 100)}`} />
              </svg>
              <span className="absolute font-headline text-label-lg text-charcoal dark:text-dark-on-surface tabular-nums">{overall.pct || 0}%</span>
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-slate-navy text-light-on-secondary rounded-xl p-5 shadow-[0_14px_28px_-8px_rgba(36,33,69,0.28)] flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <span className="font-headline text-label-sm text-dark-secondary">Focus Session</span>
              <span className="px-2.5 py-0.5 rounded-full bg-electric-indigo text-light-on-primary font-headline text-label-sm">Ready</span>
            </header>
            <div>
              <p className="font-display text-display-lg text-light-on-secondary tabular-nums">25:00</p>
              <p className="font-body text-body-sm text-light-on-secondary/80 line-clamp-2">{todayTasks[0]?.title || 'Pick a task from your goal to start a focus session.'}</p>
            </div>
            <Link to={todayTasks[0] ? `/curriculum-month?month=${todayTasks[0].monthId}&curriculum=${encodeURIComponent(todayTasks[0].curriculumId)}` : '/goals'} className="inline-flex items-center justify-center rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-lg text-white hover:bg-electric-indigo-hover">
              {todayTasks[0] ? 'Open task' : 'Open goals'}
            </Link>
          </motion.section>
        </aside>
      </main>
    </div>
  )
}

function TaskRow({ task, onToggle }) {
  return (
    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 rounded-md bg-shell-surface border border-hairline hover:border-dashed-border transition-colors dark:border-dark-outline dark:bg-dark-surface-variant">
      <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
        <input type="checkbox" className="w-4 h-4 rounded text-electric-indigo border-dashed-border focus:ring-electric-indigo flex-shrink-0 mt-0.5" checked={false} onChange={onToggle} />
        <div className="min-w-0">
          <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface truncate">{task.title}</p>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">{task.curriculumTitle} · Month {task.monthNumber} · {task.durationMin} min</p>
        </div>
      </label>
      <div className="flex items-center gap-2 shrink-0">
        <span className="px-2.5 py-1 rounded-full bg-soft-lavender text-light-on-primary-container font-headline text-label-sm uppercase">{task.type}</span>
        <Link to={`/curriculum-month?month=${task.monthId}&curriculum=${encodeURIComponent(task.curriculumId)}`} className="text-electric-indigo hover:underline font-headline text-label-sm">Open</Link>
      </div>
    </div>
  )
}
