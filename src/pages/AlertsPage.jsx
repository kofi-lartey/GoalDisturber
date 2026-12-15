import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { TriangleAlert, TrendingDown, Flame, Clock, CheckCircle2, Bell, ArrowRight, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCurriculumProgress } from '../hooks/useCurriculumProgress'
import { getSavedCurriculum } from '../utils/savedCurriculum'
import { useUserGoals } from '../hooks/useUserGoals'
import { buildAlerts } from '../utils/goalInsights'

const iconByType = { overdue: TriangleAlert, slipping: TrendingDown, streak: Flame, reminder: Clock }

export default function AlertsPage() {
  const { user } = useAuth()
  const name = user?.name?.split(/\s+/)[0] || 'there'
  const { curricula: dbCurricula, loading, error, refresh } = useUserGoals()
  const saved = useMemo(() => getSavedCurriculum(), [])
  const primary = saved || dbCurricula[0] || null
  const active = primary || { id: 'none', months: [] }
  const { monthProgress, isDone } = useCurriculumProgress(active, primary?.isDbGoal ? primary.goalId : null)
  const alerts = useMemo(() => primary ? buildAlerts({ curriculaList: [primary], monthProgress, isDone, userName: name }) : [], [primary, monthProgress, isDone, name])

  const counts = {
    overdue: alerts.filter((a) => a.type === 'overdue').length,
    slipping: alerts.filter((a) => a.type === 'slipping').length,
    streak: alerts.filter((a) => a.type === 'streak').length,
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:px-8 lg:py-12">
      <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-headline text-label-sm uppercase tracking-[0.18em] text-electric-indigo">Disturbances</p>
          <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Disturbance alerts</h1>
          <p className="mt-1 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">What needs attention now, based on your real goal progress.</p>
          {error && <p className="mt-1 text-label-sm text-red-600">Could not load goals: {error}</p>}
        </div>
        <button type="button" onClick={refresh} className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-hairline dark:border-dark-outline text-label-sm text-light-on-surface-variant hover:text-charcoal"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</button>
      </motion.header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="xl:col-span-8 flex flex-col gap-3">
          {!loading && alerts.length === 0 && (
            <div className="rounded-xl border border-dashed border-hairline bg-light-surface p-10 text-center dark:border-dark-outline dark:bg-dark-surface">
              <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-mint-text" />
              <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{primary ? 'All clear' : 'No active goal yet'}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{primary ? 'No disturbance alerts right now.' : 'Create a goal to start tracking disturbances.'}</p>
              {!primary && <Link to="/describe" className="mt-3 inline-flex items-center gap-1 font-headline text-label-sm text-electric-indigo hover:underline">Create goal <ArrowRight className="h-3.5 w-3.5" /></Link>}
            </div>
          )}
          {alerts.map((a, i) => {
            const Icon = iconByType[a.type] || Bell
            return (
              <motion.article key={a.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-light-surface p-4 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
                <div className="flex items-start gap-3">
                  <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${a.tone}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <div>
                    <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{a.title}</h2>
                    <p className="mt-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{a.detail}</p>
                  </div>
                </div>
                <a href={a.href} className="inline-flex items-center gap-1 rounded-full bg-electric-indigo px-4 py-2 font-headline text-label-sm text-white hover:bg-electric-indigo-hover">{a.action} <ArrowRight className="h-3.5 w-3.5" /></a>
              </motion.article>
            )
          })}
        </section>

        <aside className="xl:col-span-4 flex flex-col gap-4">
          <div className="rounded-xl border border-hairline bg-light-surface p-5 dark:border-dark-outline dark:bg-dark-surface">
            <h3 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Alert status</h3>
            <div className="mt-4 space-y-3">
              <StatusRow icon={TriangleAlert} label="Overdue" value={String(counts.overdue)} color="text-blush-text" />
              <StatusRow icon={TrendingDown} label="Slipping" value={String(counts.slipping)} color="text-amber-600" />
              <StatusRow icon={Flame} label="In progress / streak" value={String(counts.streak)} color="text-electric-indigo" />
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-light-surface p-5 dark:border-dark-outline dark:bg-dark-surface">
            <h3 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">How alerts work</h3>
            <div className="mt-4 space-y-3">
              <InfoRow icon={CheckCircle2} text="Alerts are derived from your goal progress." />
              <InfoRow icon={Bell} text="Alerts link to the exact next month/task to act on." />
              <InfoRow icon={Clock} text="Complete items in Today or the checklist to clear alerts." />
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

function StatusRow({ icon: Icon, label, value, color }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-shell-surface px-3 py-2 dark:bg-dark-surface-variant">
      <span className="flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"><Icon className={`h-4 w-4 ${color}`} /> {label}</span>
      <span className={`font-headline text-title-md tabular-nums ${color}`}>{value}</span>
    </div>
  )
}
function InfoRow({ icon: Icon, text }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-electric-indigo"><Icon className="h-4 w-4" /></span>
      <p className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">{text}</p>
    </div>
  )
}
