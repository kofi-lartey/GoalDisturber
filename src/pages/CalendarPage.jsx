import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Flame, TrendingUp, Target, MessageSquare, Zap } from 'lucide-react'
import { Button } from '../components/ui'

const SHADES = ['bg-soft-lavender', 'bg-dashed-border', 'bg-dark-primary', 'bg-electric-indigo']
const PATTERN = [0,1,2,3,2,1,3, 1,2,3,3,2,1,0, 2,3,1,2,3,3,2, 0,1,2,2,3,1,2, 1,2,3,3,2,2,1, 3,2,1,2,3,3,2, 1,0,2,3,2,1,2, 2,3,3,1,2,3,2, 1,2,2,3,3,2,1, 2,3,1,2,3,3,3, 1,2,3,2,2,3,1, 2,3,3,3,2,3,3]

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const mockGoals = [
  { name: 'AI Engineer', month: 3, done: 9, total: 12, status: 'Ahead by 2 days', pct: 75, color: 'electric-indigo' },
  { name: 'Fluent Twi', month: 2, done: 13, total: 20, status: 'On track', pct: 65, color: 'electric-indigo' },
  { name: 'System Design', month: 6, done: 11, total: 12, status: 'Final week', pct: 92, color: 'mint' },
]

const mockFocusWindows = [
  { time: '08:00–10:00 AM', pct: 64, label: 'Peak' },
  { time: '07:00–09:00 PM', pct: 26, label: 'Evening' },
  { time: 'Weekend afternoons', pct: 10, label: 'Weekend' },
]

const mockChannels = [
  { name: 'WhatsApp Bot', icon: MessageSquare, color: 'text-notification-dot', rate: 92 },
  { name: 'Web Push', icon: Zap, color: 'text-dark-secondary', rate: 71 },
]

const KPI_DATA = [
  { label: 'Total Tasks Done', value: '148', delta: '+18 this week', icon: CheckCircle, iconColor: 'text-mint-text', deltaColor: 'bg-mint-fill text-mint-text' },
  { label: 'Current Streak', value: '12 days', delta: 'Zero missed nudges', icon: Flame, iconColor: 'text-electric-indigo-hover', deltaColor: 'bg-soft-lavender text-light-on-primary-container' },
  { label: 'Longest Streak', value: '21 days', delta: 'Set in Oct 2026', icon: Target, iconColor: 'text-light-on-surface-variant', deltaColor: 'text-light-on-surface-variant' },
  { label: 'Nudge Response', value: '89%', delta: 'WhatsApp + Web', icon: MessageSquare, iconColor: 'text-mint-text', deltaColor: 'bg-mint-fill text-mint-text' },
]

export default function CalendarPage() {
  const [timeframe, setTimeframe] = useState('12w')

  // Compute heatmap columns during render (derived state)
  const heatmapCols = []
  for (let w = 0; w < 12; w++) {
    const cells = []
    for (let d = 0; d < 7; d++) {
      const idx = (w * 7 + d) % PATTERN.length
      cells.push(<span key={`${w}-${d}`} className={`w-full h-4 rounded-sm ${SHADES[PATTERN[idx]]}`} />)
    }
    heatmapCols.push(<div key={w} className="flex flex-col gap-1.5">{cells}</div>)
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12 flex flex-col gap-8">

      {/* Insights Header + Timeframe Filter */}
      <section aria-label="Insights header" className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Consistency &amp; Pace</h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">12-week accountability overview across your active goals and daily nudges.</p>
        </div>

        <div role="tablist" aria-label="Insights timeframe" className="flex items-center gap-1 p-1 rounded-full bg-light-surface border border-hairline dark:border-dark-outline dark:bg-dark-surface">
          <button
            type="button"
            aria-selected={timeframe === '12w'}
            onClick={() => setTimeframe('12w')}
            className={`range-pill px-3.5 py-1.5 rounded-full font-headline transition-colors ${
              timeframe === '12w'
                ? 'bg-electric-indigo text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="text-label-sm">12 weeks</span>
          </button>
          <button
            type="button"
            aria-selected={timeframe === '30d'}
            onClick={() => setTimeframe('30d')}
            className={`range-pill px-3.5 py-1.5 rounded-full font-headline transition-colors ${
              timeframe === '30d'
                ? 'bg-electric-indigo text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="text-label-sm">30 days</span>
          </button>
          <button
            type="button"
            aria-selected={timeframe === 'all'}
            onClick={() => setTimeframe('all')}
            className={`range-pill px-3.5 py-1.5 rounded-full font-headline transition-colors ${
              timeframe === 'all'
                ? 'bg-electric-indigo text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="text-label-sm">All time</span>
          </button>
        </div>
      </section>

      {/* Top Row: 4 Bento KPI Cards */}
      <section aria-label="Key metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {KPI_DATA.map((kpi, i) => (
          <motion.article
            key={kpi.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-1"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{kpi.label}</span>
              <kpi.icon className={`h-4 w-4 ${kpi.iconColor}`} aria-hidden="true" />
            </div>
            <span className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface tabular-nums">{kpi.value}</span>
            <span className={`self-start px-2.5 py-0.5 rounded-full font-headline tabular-nums ${kpi.deltaColor}`}>
              <span className="text-label-sm">{kpi.delta}</span>
            </span>
          </motion.article>
        ))}
      </section>

      {/* Main 12-Column Bento Grid */}
      <main className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

        {/* Left 8 Columns: Heatmap + Monthly Pace */}
        <div className="xl:col-span-8 flex flex-col gap-6">

          {/* 12-Week Check-in Heatmap */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4"
            aria-label="12-week contribution heatmap"
          >
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">12-Week Check-in Heatmap</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">78 active days · 6.5 tasks/week avg</p>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Less</span>
                <span className="w-4 h-4 rounded-sm bg-soft-lavender" title="1 task" />
                <span className="w-4 h-4 rounded-sm bg-dashed-border" title="2 tasks" />
                <span className="w-4 h-4 rounded-sm bg-dark-primary" title="3 tasks" />
                <span className="w-4 h-4 rounded-sm bg-electric-indigo" title="4+ tasks" />
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">More</span>
              </div>
            </header>

            <div className="flex items-stretch gap-2">
              <div className="flex flex-col justify-between py-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm shrink-0">
                {DAY_LABELS.map((day) => <span key={day}>{day}</span>)}
              </div>
              <div id="heatmap-grid" className="flex-1 grid grid-cols-12 gap-2">
                {heatmapCols}
              </div>
            </div>
          </motion.section>

          {/* Per-Goal Monthly Pace */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4"
            aria-label="Per-goal monthly pace"
          >
            <header className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Monthly Pace by Goal</h2>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">% of monthly checklist completed</span>
            </header>

            <div className="flex flex-col gap-4">
              {mockGoals.map((goal, i) => (
                <motion.div
                  key={goal.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.05 }}
                  className="rounded-md bg-shell-surface border border-hairline p-4 flex flex-col gap-2 dark:border-dark-outline dark:bg-dark-surface-variant"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{goal.name} · Month {goal.month}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{goal.done} of {goal.total} tasks · {goal.status}</p>
                    </div>
                    <span className={`font-headline text-label-lg tabular-nums ${goal.color === 'mint' ? 'text-mint-text' : 'text-electric-indigo-hover'}`}>{goal.pct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-soft-lavender overflow-hidden">
                    <div className="h-full rounded-full bg-electric-indigo" style={{ width: `${goal.pct}%` }} />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>
        </div>

        {/* Right 4 Columns: Peak Focus Windows + Channel Effectiveness + Milestone */}
        <aside aria-label="Focus windows and channel analytics" className="xl:col-span-4 flex flex-col gap-6">

          {/* Right Card 1: Peak Focus Windows */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4"
          >
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Peak Focus Hours</h2>
              <span className="font-headline text-label-sm text-electric-indigo-hover bg-soft-lavender px-2.5 py-0.5 rounded-full">Morning</span>
            </header>

            <div className="flex flex-col gap-2 tabular-nums">
              {mockFocusWindows.map((win, i) => (
                <motion.div
                  key={win.time}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                  className="flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">{win.time}</span>
                    <span className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{win.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-soft-lavender overflow-hidden">
                    <div className="h-full rounded-full bg-electric-indigo" style={{ width: `${win.pct}%` }} />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Right Card 2: Channel Effectiveness (Slate Navy) */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-slate-navy text-light-on-secondary rounded-xl p-5 shadow-[0_14px_28px_-8px_rgba(36,33,69,0.28)] flex flex-col gap-4"
          >
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md">Nudge Channels</h2>
              <span className="font-headline text-label-sm text-dark-secondary">Reply rate</span>
            </header>

            <div className="flex flex-col gap-2 tabular-nums">
              {mockChannels.map((ch, i) => (
                <motion.div
                  key={ch.name}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.05 }}
                  className="rounded bg-slate-navy-hover p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <ch.icon className={`h-4 w-4 ${ch.color}`} aria-hidden="true" />
                    <span className="font-headline text-label-lg">{ch.name}</span>
                  </div>
                  <span className="font-headline text-headline-md">{ch.rate}%</span>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Right Card 3: Electric Indigo Milestone Card */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-electric-indigo text-light-on-primary rounded-xl p-5 shadow-[0_14px_28px_-8px_rgba(91,75,255,0.35)] flex flex-col gap-4"
          >
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded bg-light-surface/15 flex items-center justify-center">
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-headline text-headline-md">Ahead of schedule</h3>
            </div>
            <p className="font-body text-body-sm text-light-on-primary/90">
              At your 4.5 hrs/wk pace, AI Engineer Month 3 finishes 5 days early.
            </p>
            <Button
              variant="secondary"
              href="#today"
              className="w-full py-2.5 px-4 rounded-full bg-light-surface text-electric-indigo hover:bg-soft-lavender font-headline"
            >
              <span className="text-label-lg">Open Today&apos;s Queue</span>
            </Button>
          </motion.section>
        </aside>

      </main>
    </div>
  )
}