import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, AlertCircle, Bolt, Clock, Flame } from 'lucide-react'
import { Button } from '../components/ui'

/* ─────────── TYPES ─────────── */
const mockTasks = [
  {
    id: '1',
    title: 'Explain lists vs tuples in Python',
    goal: 'AI Engineer',
    month: 3,
    duration: 45,
    progress: 75,
    status: 'focusing',
  },
  {
    id: '2',
    title: 'Complete Twi greeting tone drill',
    goal: 'Fluent Twi',
    month: 2,
    duration: 30,
    progress: 50,
    status: 'in-progress',
  },
  {
    id: '3',
    title: 'Build REST API endpoint with FastAPI',
    goal: 'AI Engineer',
    month: 3,
    duration: 60,
    progress: 10,
    status: 'pending',
  },
]

const mockOverdue = [
  {
    id: '4',
    title: 'Write CLI calculator edge-case tests',
    goal: 'AI Engineer',
    month: 2,
    duration: 45,
    due: 'Yesterday',
  },
  {
    id: '5',
    title: 'Record 5-min Twi voice drill',
    goal: 'Fluent Twi',
    month: 1,
    duration: 15,
    due: '2 days ago',
  },
]

const mockCompleted = [
  {
    id: '6',
    title: 'Review Python dictionary comprehensions',
    time: '08:40 AM',
  },
  {
    id: '7',
    title: 'Practice 15 Twi market phrases',
    time: '10:15 AM',
  },
]

const mockNudges = [
  { id: 'n1', label: 'Morning check-in', time: '08:30 AM', channel: 'WhatsApp', status: 'sent', icon: CheckCircle, color: 'mint' },
  { id: 'n2', label: 'Overdue alert', time: '06:00 PM', channel: 'WhatsApp', status: 'next', icon: AlertCircle, color: 'blush' },
  { id: 'n3', label: 'Evening wrap-up', time: '08:30 PM', channel: 'Web Push', status: 'queued', icon: Clock, color: 'indigo' },
]

// const _spring = { type: 'spring', stiffness: 260, damping: 26 }

export default function TodayPage() {
  const [filter, setFilter] = useState('all')
  const [_focusedTaskId, _setFocusedTaskId] = useState('1')
  const [timer, _setTimer] = useState({ minutes: 24, seconds: 18, running: true })

  const filteredTasks = useMemo(() => {
    if (filter === 'all') return mockTasks
    return mockTasks.filter(t => t.goal === filter)
  }, [filter])

  const progress = useMemo(() => {
    const total = mockTasks.length + mockOverdue.length + mockCompleted.length
    const done = mockCompleted.length
    return Math.round((done / total) * 100)
  }, [])

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12 flex flex-col gap-8">

      {/* Today Header + Filter Pills */}
      <section aria-label="Today header and goal filters" className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">
            Today&apos;s Checklist
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Sunday, Dec 7, 2026 · 7 tasks across 2 active goals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Filter by goal" className="flex items-center gap-1 p-1 rounded-full bg-light-surface border border-hairline dark:border-dark-outline dark:bg-dark-surface">
            <button
              type="button"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`filter-pill px-3.5 py-1.5 rounded-full font-headline transition-colors ${
                filter === 'all'
                  ? 'bg-electric-indigo text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="text-label-sm">All goals</span>
            </button>
            <button
              type="button"
              aria-selected={filter === 'AI Engineer'}
              onClick={() => setFilter('AI Engineer')}
              className={`filter-pill px-3.5 py-1.5 rounded-full font-headline transition-colors ${
                filter === 'AI Engineer'
                  ? 'bg-electric-indigo text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="text-label-sm">AI Engineer</span>
            </button>
            <button
              type="button"
              aria-selected={filter === 'Fluent Twi'}
              onClick={() => setFilter('Fluent Twi')}
              className={`filter-pill px-3.5 py-1.5 rounded-full font-headline transition-colors ${
                filter === 'Fluent Twi'
                  ? 'bg-electric-indigo text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="text-label-sm">Fluent Twi</span>
            </button>
          </div>

          <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-soft-lavender text-light-on-primary-container font-headline tabular-nums">
            <Flame className="h-4 w-4 text-electric-indigo-hover" aria-hidden="true" />
            <span className="text-label-sm">12-day streak</span>
          </span>
        </div>
      </section>

      {/* 12-Column Bento Grid */}
      <main className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

        {/* Left/Main 8 Columns: Overdue + Today's Focus + Completed */}
        <div className="xl:col-span-8 flex flex-col gap-6">

          {/* 1. Overdue & Slipping Card */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4"
            aria-label="Overdue tasks"
          >
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded bg-blush-fill text-blush-text flex items-center justify-center">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Overdue</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-blush-fill text-blush-text font-headline tabular-nums">
                  <span className="text-label-sm">2 slipping</span>
                </span>
              </div>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">WhatsApp nudge at 06:00 PM</span>
            </header>

            <div className="flex flex-col gap-2">
              {mockOverdue.map((task) => (
                <label
                  key={task.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 rounded-md bg-blush-fill/35 border border-blush-fill cursor-pointer hover:bg-blush-fill/55 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <input type="checkbox" className="w-4 h-4 rounded text-electric-indigo border-blush-text focus:ring-electric-indigo" />
                    <span className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{task.title}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{task.duration}m</span>
                    <span className="px-3 py-1 rounded-full bg-blush-fill text-blush-text font-headline">
                      <span className="text-label-sm">{task.goal} · {task.due}</span>
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </motion.section>

          {/* 2. Today's Priority Queue */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4"
            aria-label="Today&apos;s Priority Queue"
          >
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded bg-soft-lavender text-electric-indigo-hover flex items-center justify-center">
                  <Bolt className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Priority Queue</h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-electric-indigo text-light-on-primary font-headline tabular-nums">
                <span className="text-label-sm">3 tasks · 75% pace</span>
              </span>
            </header>

            <div className="flex flex-col gap-2">
              {filteredTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 rounded-md bg-shell-surface border border-hairline hover:border-dashed-border transition-colors dark:border-dark-outline dark:bg-dark-surface-variant"
                >
                  <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-electric-indigo border-dashed-border focus:ring-electric-indigo flex-shrink-0 mt-0.5"
                      checked={task.status === 'done'}
                      onChange={() => {}}
                    />
                    <div className="min-w-0">
                      <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface truncate">{task.title}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{task.goal} · Month {task.month} · {task.duration} min</p>
                    </div>
                  </label>
                  <div className="flex items-center gap-2 shrink-0">
                    {task.status === 'focusing' && (
                      <span className="px-2.5 py-1 rounded-full bg-electric-indigo text-light-on-primary font-headline tabular-nums">
                        <span className="text-label-sm">Focusing</span>
                      </span>
                    )}
                    {task.status === 'in-progress' && (
                      <span className="px-2.5 py-1 rounded-full bg-soft-lavender text-light-on-primary-container font-headline tabular-nums">
                        <span className="text-label-sm">{task.progress}%</span>
                      </span>
                    )}
                    {task.status === 'pending' && (
                      <span className="px-2.5 py-1 rounded-full bg-soft-lavender text-light-on-primary-container font-headline tabular-nums">
                        <span className="text-label-sm">{task.progress}%</span>
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* 3. Completed Today Card */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4"
            aria-label="Done Today"
          >
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded bg-mint-fill text-mint-text flex items-center justify-center">
                  <CheckCircle className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Done Today</h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-mint-fill text-mint-text font-headline tabular-nums">
                <span className="text-label-sm">2 completed</span>
              </span>
            </header>

            <div className="flex flex-col gap-2">
              {mockCompleted.map((task) => (
                <label key={task.id} className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-2 rounded-md bg-shell-surface border border-hairline cursor-pointer dark:border-dark-outline dark:bg-dark-surface-variant">
                  <span className="flex items-center gap-2">
                    <input type="checkbox" checked className="w-4 h-4 rounded text-electric-indigo border-dashed-border focus:ring-electric-indigo" />
                    <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through">{task.title}</span>
                  </span>
                  <span className="px-3 py-1 rounded-full bg-mint-fill text-mint-text font-headline tabular-nums">
                    <span className="text-label-sm">{task.time}</span>
                  </span>
                </label>
              ))}
            </div>
          </motion.section>
        </div>

        {/* Right 4 Columns: Daily Progress Ring + Active Focus Timer + Nudge Timeline */}
        <aside aria-label="Daily focus and nudges" className="xl:col-span-4 flex flex-col gap-6">

          {/* Right Card 1: Daily Progress Ring */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex items-center justify-between gap-4"
          >
            <div className="flex flex-col gap-1">
              <span className="font-headline text-label-sm text-electric-indigo-hover">Daily Pace</span>
              <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Today&apos;s Goal</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">2 of 7 tasks done · 2h 15m left</p>
            </div>

            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                <circle cx="32" cy="32" r="26" fill="none" stroke="#EAE8FF" strokeWidth="6" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="#5B4BFF"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="163.36"
                  strokeDashoffset={`${163.36 * (1 - progress / 100)}`}
                />
              </svg>
              <span className="absolute font-headline text-label-lg text-charcoal dark:text-dark-on-surface tabular-nums">{progress}%</span>
            </div>
          </motion.section>

          {/* Right Card 2: Active Focus Timer (Slate Navy) */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-slate-navy text-light-on-secondary rounded-xl p-5 shadow-[0_14px_28px_-8px_rgba(36,33,69,0.28)] flex flex-col gap-4"
          >
            <header className="flex items-center justify-between gap-2">
              <span className="font-headline text-label-sm text-dark-secondary">Focus Session</span>
              <span className="px-2.5 py-0.5 rounded-full bg-electric-indigo text-light-on-primary font-headline">
                <span className="text-label-sm">Running</span>
              </span>
            </header>

            <div>
              <p className="font-display text-display-lg text-light-on-secondary tabular-nums">{timer.minutes.toString().padStart(2, '0')}:{timer.seconds.toString().padStart(2, '0')}</p>
              <p className="font-body text-body-sm text-light-on-secondary/80">Explain lists vs tuples in Python</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                className="py-2 px-3 rounded-full bg-slate-navy-hover hover:bg-electric-indigo text-light-on-secondary font-headline"
              >
                <span className="text-label-lg">Pause</span>
              </Button>
              <Button
                variant="primary"
                className="py-2 px-3 rounded-full font-headline"
              >
                <span className="text-label-lg">Mark done</span>
              </Button>
            </div>
          </motion.section>

          {/* Right Card 3: Upcoming Nudges Timeline */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4"
          >
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Nudge Schedule</h2>
              <a href="#integrations" className="font-headline text-label-sm text-electric-indigo-hover hover:underline">Edit</a>
            </header>

            <div className="flex flex-col gap-2">
              {mockNudges.map((nudge) => {
                const statusStyles = {
                  sent: 'bg-mint-fill text-mint-text',
                  next: 'bg-blush-fill text-blush-text',
                  queued: 'bg-soft-lavender text-light-on-primary-container',
                }
                const Icon = nudge.icon
                return (
                  <div key={nudge.id} className="flex items-center justify-between rounded bg-shell-surface border border-hairline px-3 py-2.5 dark:border-dark-outline dark:bg-dark-surface-variant">
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${nudge.color === 'mint' ? 'text-mint-text' : nudge.color === 'blush' ? 'text-blush-text' : 'text-electric-indigo-hover'}`} aria-hidden="true" />
                      <div>
                        <p className="font-headline text-label-lg text-charcoal dark:text-dark-on-surface">{nudge.label}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{nudge.time} · {nudge.channel}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full font-headline text-label-sm ${statusStyles[nudge.status]}`}>
                      {nudge.status.charAt(0).toUpperCase() + nudge.status.slice(1)}
                    </span>
                  </div>
                )
              })}
            </div>
          </motion.section>
        </aside>

      </main>
    </div>
  )
}