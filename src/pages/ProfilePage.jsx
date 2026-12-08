import { motion } from 'framer-motion'
import { UserRound, Target, Flame, CheckCircle2, Trophy, CalendarDays, Settings, MessageCircle } from 'lucide-react'

const goals = [
  { name: 'AI Engineer', progress: 75, month: 'Month 3 of 6', tone: 'bg-electric-indigo' },
  { name: 'Fluent Twi', progress: 65, month: 'Month 2 of 4', tone: 'bg-electric-indigo' },
  { name: 'System Design', progress: 92, month: 'Month 6 of 6', tone: 'bg-mint-text' },
]

const activity = [
  { id: 1, text: 'Completed "Explain lists vs tuples in Python"', time: 'Today · 08:40 AM' },
  { id: 2, text: 'Shared a milestone on the Goal Wall', time: 'Yesterday' },
  { id: 3, text: 'Kept a 12-day streak', time: 'This week' },
]

export default function ProfilePage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:px-8 lg:py-12">
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline bg-light-surface p-6 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-soft-lavender text-electric-indigo">
              <UserRound className="h-8 w-8" />
            </div>
            <div>
              <p className="font-headline text-label-sm uppercase tracking-[0.18em] text-electric-indigo">Accountability profile</p>
              <h1 className="font-display text-headline-lg text-charcoal dark:text-dark-on-surface">Gberbie</h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Building consistency, one disturbed day at a time.</p>
            </div>
          </div>
          <a href="#settings" className="inline-flex items-center gap-2 self-start rounded-full border border-hairline px-4 py-2 font-headline text-label-sm text-charcoal hover:bg-soft-lavender dark:border-dark-outline dark:text-dark-on-surface">
            <Settings className="h-4 w-4" /> Settings
          </a>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={Target} label="Active goals" value="3" />
          <Stat icon={CheckCircle2} label="Tasks done" value="148" />
          <Stat icon={Flame} label="Current streak" value="12 days" />
          <Stat icon={Trophy} label="Milestones" value="9" />
        </div>
      </motion.section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="xl:col-span-7 rounded-2xl border border-hairline bg-light-surface p-6 dark:border-dark-outline dark:bg-dark-surface">
          <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Active goals</h2>
          <div className="mt-4 space-y-4">
            {goals.map((g) => (
              <div key={g.name} className="rounded-xl border border-hairline bg-shell-surface p-4 dark:border-dark-outline dark:bg-dark-surface-variant">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{g.name}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{g.month}</p>
                  </div>
                  <span className="font-headline text-label-lg text-electric-indigo tabular-nums">{g.progress}%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-soft-lavender overflow-hidden">
                  <div className={`h-full rounded-full ${g.tone}`} style={{ width: `${g.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="xl:col-span-5 flex flex-col gap-6">
          <div className="rounded-2xl border border-hairline bg-light-surface p-6 dark:border-dark-outline dark:bg-dark-surface">
            <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Recent activity</h2>
            <div className="mt-4 space-y-4">
              {activity.map((a) => (
                <div key={a.id} className="flex gap-3">
                  <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-soft-lavender text-electric-indigo">
                    <CalendarDays className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">{a.text}</p>
                    <p className="font-body text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-navy p-6 text-white">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-dark-secondary" />
              <h2 className="font-headline text-headline-md">Accountability</h2>
            </div>
            <p className="mt-2 font-body text-body-sm text-white/80">Invite a partner to follow your progress and keep you honest.</p>
            <button type="button" className="mt-4 rounded-full bg-electric-indigo px-4 py-2 font-headline text-label-sm text-white hover:bg-electric-indigo-hover">Invite partner</button>
          </div>
        </aside>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-hairline bg-shell-surface p-4 dark:border-dark-outline dark:bg-dark-surface-variant">
      <Icon className="h-5 w-5 text-electric-indigo" aria-hidden="true" />
      <p className="mt-2 font-headline text-title-md text-charcoal dark:text-dark-on-surface">{value}</p>
      <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</p>
    </div>
  )
}
