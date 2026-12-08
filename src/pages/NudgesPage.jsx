import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, CheckCircle2, Clock, MessageSquare, TriangleAlert, Flame, Trophy, Zap, Mail } from 'lucide-react'

const initialNudges = [
  { id: 'n1', type: 'overdue', goal: 'AI Engineer', title: 'Write CLI calculator edge-case tests', message: 'This task is 1 day overdue. Finish it to keep Month 3 on track.', channel: 'WhatsApp', time: 'Today · 08:30 AM', status: 'unread' },
  { id: 'n2', type: 'check-in', goal: 'Fluent Twi', title: 'Morning check-in', message: 'Did you complete your 15-minute Twi drill?', channel: 'Push', time: 'Today · 09:00 AM', status: 'unread' },
  { id: 'n3', type: 'slipping', goal: 'AI Engineer', title: 'Pace slipping on Month 3', message: 'You are 2 tasks behind this week. A 45-minute session today closes the gap.', channel: 'In-app', time: 'Today · 10:15 AM', status: 'read' },
  { id: 'n4', type: 'streak-risk', goal: 'Fluent Twi', title: 'Streak at risk', message: 'No activity logged today. Complete one task before 9:00 PM to keep your 12-day streak.', channel: 'WhatsApp', time: 'Today · 12:00 PM', status: 'unread' },
  { id: 'n5', type: 'milestone', goal: 'System Design', title: 'Milestone reached', message: 'You completed 11 of 12 tasks in Month 6. One more to finish the month.', channel: 'Email', time: 'Yesterday · 06:40 PM', status: 'done' },
]

const typeMeta = {
  'check-in': { label: 'Check-in', icon: MessageSquare, tone: 'bg-mint-fill text-mint-text' },
  overdue: { label: 'Overdue', icon: TriangleAlert, tone: 'bg-blush-fill text-blush-text' },
  slipping: { label: 'Slipping', icon: Zap, tone: 'bg-amber-100 text-amber-700' },
  'streak-risk': { label: 'Streak risk', icon: Flame, tone: 'bg-soft-lavender text-electric-indigo' },
  milestone: { label: 'Milestone', icon: Trophy, tone: 'bg-yellow-100 text-yellow-700' },
}

const channelIcon = { WhatsApp: MessageSquare, Push: Bell, 'In-app': Bell, Email: Mail }

const filters = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' },
  { id: 'done', label: 'Done' },
]

export default function NudgesPage() {
  const [items, setItems] = useState(initialNudges)
  const [filter, setFilter] = useState('all')

  const visible = useMemo(() => (filter === 'all' ? items : items.filter((n) => n.status === filter)), [items, filter])
  const unread = items.filter((n) => n.status === 'unread').length

  const updateStatus = (id, status) => setItems((prev) => prev.map((n) => (n.id === id ? { ...n, status } : n)))

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:px-8 lg:py-12">
      <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-headline text-label-sm uppercase tracking-[0.18em] text-electric-indigo">Nudges</p>
          <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Active nudges</h1>
          <p className="mt-1 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {unread} unread · reminders that keep your goals moving.
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-hairline bg-light-surface p-1 dark:border-dark-outline dark:bg-dark-surface">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 font-headline text-label-sm transition-colors ${
                filter === f.id ? 'bg-electric-indigo text-white' : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </motion.header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="xl:col-span-8 flex flex-col gap-3">
          {visible.map((nudge, i) => {
            const meta = typeMeta[nudge.type]
            const Icon = meta.icon
            const ChannelIcon = channelIcon[nudge.channel] || Bell
            return (
              <motion.article
                key={nudge.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`rounded-xl border p-4 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] ${
                  nudge.status === 'unread'
                    ? 'border-electric-indigo/25 bg-light-surface dark:bg-dark-surface'
                    : 'border-hairline bg-light-surface/80 dark:border-dark-outline dark:bg-dark-surface/80'
                }`}
              >
                <div className="flex gap-3">
                  <span className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${meta.tone}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{nudge.title}</h2>
                          <span className={`rounded-full px-2 py-0.5 font-headline text-label-xs ${meta.tone}`}>{meta.label}</span>
                        </div>
                        <p className="mt-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{nudge.message}</p>
                      </div>
                      <div className="flex items-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <ChannelIcon className="h-4 w-4" aria-hidden="true" />
                        <span className="whitespace-nowrap font-body text-label-xs tabular-nums">{nudge.time}</span>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <p className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{nudge.goal}</p>
                      <div className="flex items-center gap-2">
                        {nudge.status !== 'done' && (
                          <button type="button" onClick={() => updateStatus(nudge.id, 'done')} className="inline-flex items-center gap-1 rounded-full bg-mint-fill px-3 py-1.5 font-headline text-label-sm text-mint-text">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Done
                          </button>
                        )}
                        {nudge.status === 'unread' && (
                          <button type="button" onClick={() => updateStatus(nudge.id, 'read')} className="inline-flex items-center gap-1 rounded-full bg-soft-lavender px-3 py-1.5 font-headline text-label-sm text-electric-indigo">
                            <Clock className="h-3.5 w-3.5" /> Mark read
                          </button>
                        )}
                        {nudge.status === 'read' && <span className="font-headline text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Read</span>}
                        {nudge.status === 'done' && <span className="font-headline text-label-sm text-mint-text">Completed</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            )
          })}
          {visible.length === 0 && (
            <div className="rounded-xl border border-dashed border-hairline bg-light-surface p-10 text-center dark:border-dark-outline dark:bg-dark-surface">
              <Bell className="mx-auto mb-3 h-10 w-10 text-light-on-surface-variant" />
              <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">No nudges here</p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">You&apos;re caught up for this filter.</p>
            </div>
          )}
        </section>

        <aside className="xl:col-span-4">
          <div className="rounded-xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
            <h3 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Nudge summary</h3>
            <div className="mt-4 space-y-3">
              <SummaryRow label="Unread" value={items.filter((n) => n.status === 'unread').length} tone="text-electric-indigo" />
              <SummaryRow label="Overdue alerts" value={items.filter((n) => n.type === 'overdue').length} tone="text-blush-text" />
              <SummaryRow label="Streak risks" value={items.filter((n) => n.type === 'streak-risk').length} tone="text-amber-600" />
              <SummaryRow label="Completed" value={items.filter((n) => n.status === 'done').length} tone="text-mint-text" />
            </div>
            <div className="mt-5 rounded-lg bg-shell-surface p-4 dark:bg-dark-surface-variant">
              <p className="font-headline text-label-lg text-charcoal dark:text-dark-on-surface">Response rate</p>
              <p className="mt-1 font-display text-headline-lg text-electric-indigo">89%</p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Most nudges answered within 20 minutes.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

function SummaryRow({ label, value, tone }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-shell-surface px-3 py-2 dark:bg-dark-surface-variant">
      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</span>
      <span className={`font-headline text-title-md tabular-nums ${tone}`}>{value}</span>
    </div>
  )
}
