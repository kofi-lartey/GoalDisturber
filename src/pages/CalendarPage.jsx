import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Flame, Target, MessageSquare, Zap, TrendingUp } from 'lucide-react'
import { Button } from '../components/ui'
import { Link } from 'react-router-dom'
import { useCurriculumProgress } from '../hooks/useCurriculumProgress'

const SHADES = ['bg-soft-lavender', 'bg-dashed-border', 'bg-dark-primary', 'bg-electric-indigo']
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function CalendarPage() {
  const [timeframe, setTimeframe] = useState('12w')
  const { curricula, curriculumProgress, overallAll } = useCurriculumProgress()

  const goals = useMemo(() => curricula.map((c) => ({ ...c, p: curriculumProgress(c) })), [curricula, curriculumProgress])

  const heatmapCols = useMemo(() => {
    // deterministic visual based on real completion ratio (no fake history storage)
    const ratio = overallAll.pct / 100
    const cols = []
    for (let w = 0; w < 12; w++) {
      const cells = []
      for (let d = 0; d < 7; d++) {
        const idx = w * 7 + d
        const threshold = (idx % 7) / 10 + (w / 24)
        let level = 0
        if (ratio > threshold + 0.15) level = 3
        else if (ratio > threshold) level = 2
        else if (ratio > threshold - 0.15) level = 1
        cells.push(<span key={`${w}-${d}`} className={`w-full h-4 rounded-sm ${SHADES[level]}`} />)
      }
      cols.push(<div key={w} className="flex flex-col gap-1.5">{cells}</div>)
    }
    return cols
  }, [overallAll.pct])

  const kpis = [
    { label: 'Total Tasks Done', value: String(overallAll.done), delta: `${overallAll.total} tracked`, icon: CheckCircle, iconColor: 'text-mint-text', deltaColor: 'bg-mint-fill text-mint-text' },
    { label: 'Overall Progress', value: `${overallAll.pct}%`, delta: `${overallAll.goalsTotal} goals`, icon: Flame, iconColor: 'text-electric-indigo-hover', deltaColor: 'bg-soft-lavender text-light-on-primary-container' },
    { label: 'Months Completed', value: String(overallAll.monthsDone), delta: `of ${overallAll.monthsTotal} months`, icon: Target, iconColor: 'text-light-on-surface-variant', deltaColor: 'text-light-on-surface-variant' },
    { label: 'Rewards Unlocked', value: String(overallAll.rewards), delta: 'Climax completions', icon: MessageSquare, iconColor: 'text-mint-text', deltaColor: 'bg-mint-fill text-mint-text' },
  ]

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12 flex flex-col gap-8">
      <section aria-label="Insights header" className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Consistency &amp; Pace</h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Progress overview across your active goals and monthly checklists.</p>
        </div>
        <div role="tablist" aria-label="Insights timeframe" className="flex items-center gap-1 p-1 rounded-full bg-light-surface border border-hairline dark:border-dark-outline dark:bg-dark-surface">
          {['12w','30d','all'].map((t) => (
            <button key={t} type="button" aria-selected={timeframe === t} onClick={() => setTimeframe(t)} className={`px-3.5 py-1.5 rounded-full font-headline text-label-sm transition-colors ${timeframe === t ? 'bg-electric-indigo text-white' : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant'}`}>
              {t === '12w' ? '12 weeks' : t === '30d' ? '30 days' : 'All time'}
            </button>
          ))}
        </div>
      </section>

      <section aria-label="Key metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, i) => (
          <motion.article key={kpi.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{kpi.label}</span>
              <kpi.icon className={`h-4 w-4 ${kpi.iconColor}`} aria-hidden="true" />
            </div>
            <span className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface tabular-nums">{kpi.value}</span>
            <span className={`self-start px-2.5 py-0.5 rounded-full font-headline text-label-sm tabular-nums ${kpi.deltaColor}`}>{kpi.delta}</span>
          </motion.article>
        ))}
      </section>

      <main className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 flex flex-col gap-6">
          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4" aria-label="Consistency heatmap">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Consistency heatmap</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{overallAll.done} completed items · {overallAll.pct}% overall</p>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Less</span>
                {SHADES.map((s) => <span key={s} className={`w-4 h-4 rounded-sm ${s}`} />)}
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">More</span>
              </div>
            </header>
            <div className="flex items-stretch gap-2">
              <div className="flex flex-col justify-between py-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-label-sm shrink-0">
                {DAY_LABELS.map((day) => <span key={day}>{day}</span>)}
              </div>
              <div className="flex-1 grid grid-cols-12 gap-2">{heatmapCols}</div>
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4" aria-label="Per-goal pace">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Monthly pace by goal</h2>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">% of curriculum completed</span>
            </header>
            <div className="flex flex-col gap-4">
              {goals.map((goal, i) => (
                <Link to={`/curriculum?curriculum=${encodeURIComponent(goal.id)}`} key={goal.id} asChild>
                  <motion.a initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.05 }} className="rounded-md bg-shell-surface border border-hairline p-4 flex flex-col gap-2 dark:border-dark-outline dark:bg-dark-surface-variant hover:border-electric-indigo/40 transition">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{goal.title}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{goal.p.done} of {goal.p.total} items · {goal.p.monthsDone}/{goal.p.monthsTotal} months done</p>
                    </div>
                    <span className="font-headline text-label-lg tabular-nums text-electric-indigo-hover">{goal.p.pct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-soft-lavender overflow-hidden">
                    <div className="h-full rounded-full bg-electric-indigo" style={{ width: `${goal.p.pct}%` }} />
                  </div>
                </motion.a>
                </Link>
              ))}
            </div>
          </motion.section>
        </div>

        <aside aria-label="Focus windows and channel analytics" className="xl:col-span-4 flex flex-col gap-6">
          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Focus windows</h2>
              <span className="font-headline text-label-sm text-electric-indigo-hover bg-soft-lavender px-2.5 py-0.5 rounded-full">Suggested</span>
            </header>
            <div className="flex flex-col gap-2 tabular-nums">
              {[{ time: '08:00–10:00 AM', pct: 64, label: 'Peak' }, { time: '07:00–09:00 PM', pct: 26, label: 'Evening' }, { time: 'Weekend afternoons', pct: 10, label: 'Weekend' }].map((win) => (
                <div key={win.time} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between"><span className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">{win.time}</span><span className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{win.pct}%</span></div>
                  <div className="h-2 rounded-full bg-soft-lavender overflow-hidden"><div className="h-full rounded-full bg-electric-indigo" style={{ width: `${win.pct}%` }} /></div>
                </div>
              ))}
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-slate-navy text-light-on-secondary rounded-xl p-5 shadow-[0_14px_28px_-8px_rgba(36,33,69,0.28)] flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md">Nudge channels</h2>
              <span className="font-headline text-label-sm text-dark-secondary">Configured</span>
            </header>
            <div className="flex flex-col gap-2 tabular-nums">
              {[{ name: 'WhatsApp Bot', Icon: MessageSquare, rate: 'Ready' }, { name: 'Web Push', Icon: Zap, rate: 'Ready' }].map((ch) => (
                <div key={ch.name} className="rounded bg-slate-navy-hover p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2"><ch.Icon className="h-4 w-4 text-dark-secondary" aria-hidden="true" /><span className="font-headline text-label-lg">{ch.name}</span></div>
                  <span className="font-headline text-label-sm">{ch.rate}</span>
                </div>
              ))}
            </div>
            <Link to="/nudges" className="inline-flex items-center justify-center rounded-full bg-white/10 px-4 py-2 font-headline text-label-sm text-white hover:bg-white/20">Manage nudges</Link>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-electric-indigo text-light-on-primary rounded-xl p-5 shadow-[0_14px_28px_-8px_rgba(91,75,255,0.35)] flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded bg-light-surface/15 flex items-center justify-center"><TrendingUp className="h-5 w-5" aria-hidden="true" /></span>
              <h3 className="font-headline text-headline-md">{overallAll.pct >= 50 ? 'Strong momentum' : 'Keep building momentum'}</h3>
            </div>
            <p className="font-body text-body-sm text-light-on-primary/90">You have completed {overallAll.done} of {overallAll.total} tracked items across {overallAll.goalsTotal} goals.</p>
            <Link to="/today" className="w-full py-2.5 px-4 rounded-full bg-light-surface text-electric-indigo hover:bg-soft-lavender font-headline inline-flex items-center justify-center">
              <span className="text-label-lg">Open Today&apos;s Queue</span>
            </Link>
          </motion.section>
        </aside>
      </main>
    </div>
  )
}
