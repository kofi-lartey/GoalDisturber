import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, BookOpen, Check, CirclePlay, FileText, Hammer, ListChecks, Target, ChevronRight, Trophy, Lock, Sparkles, Flag } from 'lucide-react'
import { Sidebar, TopNav } from '../components/dashboard'
import { Link } from 'react-router-dom'
import { checklistMonths } from '../data/checklists'
import { useTheme } from '../context/ThemeContext'

const STORAGE_KEY = 'goal-disturber-month-progress'

function loadProgress() {
  try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}') } catch { return {} }
}
function saveProgress(data) {
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data)) } catch {}
}

function collectItems(month) {
  if (!month) return { weeks: [], weekTasks: [], flatTasks: [], quizzes: [], climaxes: [], rewards: [] }
  const weeks = Array.isArray(month.weeks) ? month.weeks : []
  const weekTasks = []
  weeks.forEach((w, wi) => {
    const base = w.id || `w${wi + 1}`
    if (w.learn) weekTasks.push({ id: `${base}-learn`, title: w.learn, kind: 'learn', week: w.number || wi + 1, weekTitle: w.title })
    if (w.read) weekTasks.push({ id: `${base}-read`, title: w.read, kind: 'read', week: w.number || wi + 1, weekTitle: w.title })
    if (w.task) weekTasks.push({ id: `${base}-task`, title: w.task, kind: 'task', week: w.number || wi + 1, weekTitle: w.title })
  })
  const quizzes = (month.quizzes || month.tasks?.filter((t) => t.type === 'quiz') || []).map((q, i) => ({ id: q.id || `q-${i}`, title: q.title || q.text, kind: 'quiz' }))
  // projects/climax: prefer explicit projects array, else task items typed project
  const rawProjects = month.projects?.length ? month.projects : (month.tasks?.filter((t) => t.type === 'project') || [])
  const climaxes = rawProjects.map((p, i) => ({ id: p.id || `p-${i}`, title: p.title || p.text, kind: 'climax' }))
  // flat tasks (legacy)
  const flatTasks = (!weeks.length ? (month.tasks?.filter((t) => !t.type || t.type === 'task') || []) : []).map((t, i) => ({ id: t.id || `t-${i}`, title: t.title || t.text, kind: 'task', duration: t.duration }))
  const rewards = (month.rewards || []).map((r, i) => ({ id: r.id || `r-${i}`, title: r.title || r.text, kind: 'reward' }))
  return { weeks, weekTasks, flatTasks, quizzes, climaxes, rewards }
}

export default function MonthDetailPage({ monthId }) {
  const { isDark } = useTheme()
  const fallbackId = monthId || 'month-3'
  // Unknown ids must not silently substitute a different month (previously
  // checklistMonths[2]); render an explicit not-found state below.
  const month = useMemo(() => checklistMonths.find((item) => item.id === fallbackId) || null, [fallbackId])
  const { weeks, weekTasks, flatTasks, quizzes, climaxes, rewards } = useMemo(() => collectItems(month), [month])

  const allTrackable = useMemo(() => [...weekTasks, ...flatTasks, ...quizzes, ...climaxes], [weekTasks, flatTasks, quizzes, climaxes])

  const [completedIds, setCompletedIds] = useState(() => {
    const stored = loadProgress()
    if (month?.id && stored[month.id]) return new Set(stored[month.id])
    return new Set((month?.tasks || []).filter((t) => t.completed).map((t) => t.id))
  })

  useEffect(() => {
    if (!month) return
    const stored = loadProgress()
    if (stored[month.id]) setCompletedIds(new Set(stored[month.id]))
    else {
      const seeded = (month.tasks || []).filter((t) => t.completed).map((t) => t.id)
      setCompletedIds(new Set(seeded))
    }
  }, [month?.id, month?.tasks])

  const persist = (next) => {
    const stored = loadProgress()
    stored[month.id] = Array.from(next)
    saveProgress(stored)
  }

  const toggle = (id) => setCompletedIds((prev) => {
    const next = new Set(prev)
    next.has(id) ? next.delete(id) : next.add(id)
    persist(next)
    return next
  })

  const totalItems = allTrackable.length
  const doneItems = allTrackable.filter((i) => completedIds.has(i.id)).length
  const progress = totalItems ? Math.round((doneItems / totalItems) * 100) : 0
  const allWeekTasksDone = weekTasks.length > 0 && weekTasks.every((t) => completedIds.has(t.id))
  const allClimaxesDone = climaxes.length > 0 && climaxes.every((c) => completedIds.has(c.id))
  const rewardUnlocked = allClimaxesDone

  // group week tasks by week
  const weekGroups = useMemo(() => {
    const map = new Map()
    weekTasks.forEach((t) => {
      const k = t.week
      if (!map.has(k)) map.set(k, { number: k, title: t.weekTitle || `Week ${k}`, items: [] })
      map.get(k).items.push(t)
    })
    return Array.from(map.values())
  }, [weekTasks])

  if (!month) {
    return (
      <div className={'min-h-screen w-full flex items-center justify-center ' + (isDark ? 'dark' : '')}>
        <div className="text-center max-w-md px-4">
          <h1 className="font-headline text-2xl text-charcoal dark:text-dark-on-surface">Month not found</h1>
          <p className="mt-2 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">This checklist month could not be found.</p>
          <Link to="/checklists" className="mt-5 inline-flex items-center gap-2 rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-sm text-white">Back to checklists</Link>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`min-h-screen w-full flex flex-col lg:flex-row bg-shell-surface dark:bg-dark-surface-variant text-charcoal dark:text-dark-on-surface font-body antialiased overflow-x-hidden ${isDark ? 'dark' : ''}`}
      style={{ colorScheme: isDark ? 'dark' : 'light' }}
    >
      <Sidebar />
      <div className="flex-1 min-w-0 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-5 flex flex-col gap-3 sm:gap-4 lg:gap-5">
        <TopNav />

        <motion.header
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 sm:p-4 lg:p-6 shadow-[var(--shadow-card)] flex flex-col gap-3 sm:gap-4"
        >
          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <Link
                to="/checklists"
                aria-label="Back to checklists"
                className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-hairline dark:border-dark-outline hover:bg-soft-lavender dark:hover:bg-dark-primary-container transition"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-electric-indigo text-white font-headline shadow-[var(--shadow-badge)]">
                {month.number}
              </div>
              <div className="min-w-0">
                <span className="block text-label-xs sm:text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  Month {month.number} - {month.status}
                </span>
                <h1 className="font-headline text-base sm:text-headline-md lg:text-headline-lg leading-tight text-charcoal dark:text-dark-on-surface line-clamp-2">
                  {month.title.replace(/^Month\s+\d+\s*[·-]\s*/, '')}
                </h1>
                {month.goal && <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">{month.goal}</p>}
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-soft-lavender dark:bg-dark-primary-container px-2.5 py-1 font-headline text-label-xs sm:text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container capitalize">
              {month.status}
            </span>
          </div>

          <div className="w-full">
            <div className="mb-1.5 flex items-center justify-between gap-3 text-label-xs sm:text-label-sm">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Progress</span>
              <span className="font-headline text-charcoal dark:text-dark-on-surface">{progress}% <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant font-normal">({doneItems}/{totalItems})</span></span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
              <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full rounded-full bg-electric-indigo" />
            </div>
          </div>
        </motion.header>

        <main className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)] gap-3 sm:gap-4 lg:gap-5 items-start">
          <div className="flex flex-col gap-3 sm:gap-4 min-w-0">

            {/* Weekly breakdown */}
            {weekGroups.length > 0 ? weekGroups.map((wg) => (
              <SectionCard key={wg.number} title={`Week ${wg.number} - ${wg.title}`} icon={ListChecks} accent="text-mint-text" count={wg.items.length}>
                {wg.items.map((item, index) => (
                  <CheckRow key={item.id} index={index + 1} item={item} checked={completedIds.has(item.id)} onToggle={() => toggle(item.id)} badge={item.kind} />
                ))}
              </SectionCard>
            )) : (
              <SectionCard title="Tasks" icon={ListChecks} accent="text-mint-text" count={flatTasks.length}>
                {flatTasks.length ? flatTasks.map((task, index) => (
                  <CheckRow key={task.id} index={index + 1} item={task} checked={completedIds.has(task.id)} onToggle={() => toggle(task.id)} />
                )) : <EmptyText text="No tasks assigned for this month yet." />}
              </SectionCard>
            )}

            {/* Quiz */}
            {allWeekTasksDone && (
              <SectionCard title="Quiz" icon={Target} accent="text-amber-500" count={quizzes.length}>
                {quizzes.length ? quizzes.map((quiz, index) => (
                  <CheckRow key={quiz.id} index={index + 1} item={quiz} checked={completedIds.has(quiz.id)} onToggle={() => toggle(quiz.id)} />
                )) : <EmptyText text="No quiz scheduled yet." />}
              </SectionCard>
            )}

            {/* Climax */}
            {allWeekTasksDone && (
              <SectionCard title="Monthly climax task" icon={Hammer} accent="text-fuchsia-500" count={climaxes.length}>
                {climaxes.length ? climaxes.map((project, index) => (
                  <CheckRow key={project.id} index={index + 1} item={project} checked={completedIds.has(project.id)} onToggle={() => toggle(project.id)} highlight />
                )) : <EmptyText text="No climax task assigned yet." />}
                {climaxes.length > 0 && (
                  <p className="mt-1 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {allClimaxesDone ? 'Climax complete - your reward is unlocked.' : 'Complete the climax task to unlock this month\'s reward.'}
                  </p>
                )}
              </SectionCard>
            )}
          </div>

          <aside className="flex flex-col gap-3 sm:gap-4 min-w-0">
            {/* Reward */}
            <div className={`rounded-2xl border p-4 sm:p-5 ${rewardUnlocked ? 'border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10' : 'border-hairline bg-light-surface dark:border-dark-outline dark:bg-dark-surface'}`}>
              <div className="flex items-center gap-2">
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${rewardUnlocked ? 'bg-amber-400 text-white' : 'bg-shell-surface text-light-on-surface-variant dark:bg-dark-surface-variant dark:text-dark-on-surface-variant'}`}>
                  {rewardUnlocked ? <Trophy className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </span>
                <div>
                  <h2 className="font-headline text-title-sm sm:text-title-md">Reward</h2>
                  <p className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{rewardUnlocked ? 'Unlocked - claim it!' : 'Locked until climax task is done'}</p>
                </div>
              </div>
              <div className="mt-3">
                {rewards.length ? rewards.map((r) => (
                  <div key={r.id} className={`rounded-xl border px-3 py-3 text-label-sm ${rewardUnlocked ? 'border-amber-300/70 bg-white/70 text-charcoal dark:bg-dark-surface/60 dark:text-dark-on-surface' : 'border-dashed border-hairline text-light-on-surface-variant dark:border-dark-outline dark:text-dark-on-surface-variant'}`}>
                    <div className="flex items-start gap-2">
                      <Sparkles className={`mt-0.5 h-4 w-4 shrink-0 ${rewardUnlocked ? 'text-amber-500' : 'opacity-40'}`} />
                      <span className={rewardUnlocked ? '' : 'blur-[2px] select-none'}>{r.title}</span>
                    </div>
                  </div>
                )) : <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No reward set for this month.</p>}
              </div>
              {rewards.length > 0 && !rewardUnlocked && <p className="mt-2 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Finish the monthly climax task to reveal and claim your reward.</p>}
            </div>

            <div className="rounded-2xl border border-electric-indigo/20 bg-electric-indigo/[0.04] p-3 sm:p-4 lg:p-5">
              <Flag className="h-5 w-5 text-electric-indigo" />
              <h2 className="mt-2 sm:mt-3 font-headline text-title-sm sm:text-title-md">How to win this month</h2>
              <p className="mt-1 font-body text-label-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Work week by week: do LEARN, READ, then TASK. Pass the quiz, ship the monthly climax task, then claim your reward.
              </p>
            </div>
          </aside>
        </main>
      </div>
    </div>
  )
}

function SectionCard({ title, icon: Icon, accent, count, children }) {
  return (
    <section className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 sm:p-4 lg:p-5 flex flex-col gap-2 sm:gap-3 min-w-0">
      <div className="flex items-center justify-between gap-2 border-b border-hairline dark:border-dark-outline pb-2 sm:pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Icon className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 ${accent}`} />
          <h2 className="font-headline text-title-sm sm:text-title-md truncate">{title}</h2>
        </div>
        {typeof count === 'number' && (
          <span className="shrink-0 rounded-full bg-shell-surface dark:bg-dark-surface-variant px-2 py-0.5 text-label-xs font-headline text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {count}
          </span>
        )}
      </div>
      {children}
    </section>
  )
}

function CheckRow({ index, item, checked, onToggle, badge, highlight }) {
  const kindLabel = badge === 'learn' ? 'LEARN' : badge === 'read' ? 'READ' : badge === 'task' ? 'TASK' : null
  const kindClass = badge === 'learn' ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'
    : badge === 'read' ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300'
    : badge === 'task' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
    : ''
  return (
    <motion.label
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.995 }}
      className={`flex cursor-pointer items-start sm:items-center gap-3 rounded-xl border p-3 sm:p-4 transition-colors touch-manipulation min-w-0 ${highlight ? 'border-fuchsia-200 dark:border-fuchsia-500/30 bg-fuchsia-50/30 dark:bg-fuchsia-500/5' : 'border-hairline dark:border-dark-outline hover:border-electric-indigo'}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="mt-0.5 sm:mt-0 h-4 w-4 sm:h-5 sm:w-5 rounded text-electric-indigo shrink-0 touch-manipulation"
      />
      <span className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full bg-shell-surface dark:bg-dark-surface-variant text-label-xs font-headline">
        {index}
      </span>
      {kindLabel && <span className={`hidden sm:inline-flex shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${kindClass}`}>{kindLabel}</span>}
      <span className={`flex-1 min-w-0 font-headline text-sm sm:text-label-lg leading-snug break-words ${checked ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through' : ''}`}>
        {item.title}
      </span>
      {item.duration && (
        <span className="shrink-0 font-mono text-label-xs sm:text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
          {item.duration}
        </span>
      )}
    </motion.label>
  )
}

function EmptyText({ text }) {
  return (
    <p className="rounded-xl border border-dashed border-dashed-border p-4 sm:p-5 text-center font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
      {text}
    </p>
  )
}
