import { motion } from 'framer-motion'
import { TriangleAlert, TrendingDown, Flame, Clock, CheckCircle2, Bell } from 'lucide-react'

const alerts = [
  { id: 'a1', type: 'overdue', icon: TriangleAlert, tone: 'bg-blush-fill text-blush-text border-blush-fill', title: 'CLI calculator tests overdue', detail: 'AI Engineer · Month 3 · due yesterday', action: 'Open task' },
  { id: 'a2', type: 'slipping', icon: TrendingDown, tone: 'bg-amber-100 text-amber-700 border-amber-200', title: 'Month 3 pace slipping', detail: '2 tasks behind weekly target · 45 min to recover', action: 'Plan catch-up' },
  { id: 'a3', type: 'streak', icon: Flame, tone: 'bg-soft-lavender text-electric-indigo border-electric-indigo/20', title: '12-day streak at risk', detail: 'No check-in logged today · ends at 9:00 PM', action: 'Check in now' },
  { id: 'a4', type: 'reminder', icon: Clock, tone: 'bg-mint-fill text-mint-text border-mint-fill', title: 'Evening review scheduled', detail: 'Today · 8:30 PM · WhatsApp + Web Push', action: 'Edit schedule' },
]

const recent = [
  { id: 'r1', text: 'Morning check-in sent on WhatsApp', time: '08:30 AM', ok: true },
  { id: 'r2', text: 'Overdue alert queued for CLI calculator tests', time: '06:00 PM', ok: false },
  { id: 'r3', text: 'Weekly pace summary delivered', time: 'Yesterday', ok: true },
]

export default function AlertsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:px-8 lg:py-12">
      <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <p className="font-headline text-label-sm uppercase tracking-[0.18em] text-electric-indigo">Disturbances</p>
        <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Disturbance alerts</h1>
        <p className="mt-1 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          What needs attention now, before it slips further.
        </p>
      </motion.header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="xl:col-span-8 flex flex-col gap-3">
          {alerts.map((a, i) => {
            const Icon = a.icon
            return (
              <motion.article
                key={a.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-light-surface p-4 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface"
              >
                <div className="flex items-start gap-3">
                  <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${a.tone}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{a.title}</h2>
                    <p className="mt-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{a.detail}</p>
                  </div>
                </div>
                <a href="#today" className="inline-flex items-center rounded-full bg-electric-indigo px-4 py-2 font-headline text-label-sm text-white hover:bg-electric-indigo-hover">
                  {a.action}
                </a>
              </motion.article>
            )
          })}
        </section>

        <aside className="xl:col-span-4 flex flex-col gap-4">
          <div className="rounded-xl border border-hairline bg-light-surface p-5 dark:border-dark-outline dark:bg-dark-surface">
            <h3 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Alert status</h3>
            <div className="mt-4 space-y-3">
              <StatusRow icon={TriangleAlert} label="Overdue" value="1" color="text-blush-text" />
              <StatusRow icon={TrendingDown} label="Slipping" value="1" color="text-amber-600" />
              <StatusRow icon={Flame} label="Streak risks" value="1" color="text-electric-indigo" />
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-light-surface p-5 dark:border-dark-outline dark:bg-dark-surface">
            <h3 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Recent activity</h3>
            <div className="mt-4 space-y-3">
              {recent.map((r) => (
                <div key={r.id} className="flex items-start gap-3">
                  <span className={`mt-0.5 ${r.ok ? 'text-mint-text' : 'text-electric-indigo'}`}>
                    {r.ok ? <CheckCircle2 className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                  </span>
                  <div>
                    <p className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">{r.text}</p>
                    <p className="font-body text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{r.time}</p>
                  </div>
                </div>
              ))}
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
      <span className="flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <Icon className={`h-4 w-4 ${color}`} /> {label}
      </span>
      <span className={`font-headline text-title-md tabular-nums ${color}`}>{value}</span>
    </div>
  )
}
