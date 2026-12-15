import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, CheckCircle2, Clock, MessageSquare, TriangleAlert, Flame, Trophy, Zap, Mail, ArrowRight, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCurriculumProgress } from '../hooks/useCurriculumProgress'
import { getSavedCurriculum } from '../utils/savedCurriculum'
import { useUserGoals } from '../hooks/useUserGoals'
import { buildNudges } from '../utils/goalInsights'

const typeMeta = {
  'check-in': { label: 'Check-in', icon: MessageSquare, tone: 'bg-mint-fill text-mint-text' },
  overdue: { label: 'Overdue', icon: TriangleAlert, tone: 'bg-blush-fill text-blush-text' },
  slipping: { label: 'Slipping', icon: Zap, tone: 'bg-amber-100 text-amber-700' },
  'streak-risk': { label: 'Streak risk', icon: Flame, tone: 'bg-soft-lavender text-electric-indigo' },
  milestone: { label: 'Milestone', icon: Trophy, tone: 'bg-yellow-100 text-yellow-700' },
}
const channelIcon = { WhatsApp: MessageSquare, Push: Bell, 'Web Push': Bell, 'In-app': Bell, Email: Mail }
const filters = [{ id: 'all', label: 'All' }, { id: 'unread', label: 'Unread' }, { id: 'read', label: 'Read' }, { id: 'done', label: 'Done' }]
const STATUS_KEY = 'goal-disturber-nudge-statuses'

function loadStatuses() { try { return JSON.parse(localStorage.getItem(STATUS_KEY) || '{}') } catch { return {} } }
function saveStatuses(v) { try { localStorage.setItem(STATUS_KEY, JSON.stringify(v)) } catch {} }

export default function NudgesPage() {
  const { user } = useAuth()
  const name = user?.name?.split(/\s+/)[0] || 'there'
  const { curricula: dbCurricula, loading, error, refresh } = useUserGoals()
  const saved = useMemo(() => getSavedCurriculum(), [])
  const primary = saved || dbCurricula[0] || null
  const active = primary || { id: 'none', months: [] }
  const { monthProgress, isDone } = useCurriculumProgress(active, primary?.isDbGoal ? primary.goalId : null)
  const base = useMemo(() => primary ? buildNudges({ curriculaList: [primary], monthProgress, isDone, userName: name }) : [], [primary, monthProgress, isDone, name])
  const [statuses, setStatuses] = useState(loadStatuses)
  const [filter, setFilter] = useState('all')

  const items = useMemo(() => base.map((n) => ({ ...n, status: statuses[n.id] || n.status || 'unread' })), [base, statuses])
  const visible = useMemo(() => (filter === 'all' ? items : items.filter((n) => n.status === filter)), [items, filter])
  const unread = items.filter((n) => n.status === 'unread').length

  useEffect(() => { saveStatuses(statuses) }, [statuses])
  useEffect(() => { try { sessionStorage.setItem('goal-disturber-unread-nudges', String(unread)) } catch {} }, [unread])

  const updateStatus = (id, status) => setStatuses((prev) => ({ ...prev, [id]: status }))

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:px-8 lg:py-12">
      <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-headline text-label-sm uppercase tracking-[0.18em] text-electric-indigo">Nudges</p>
          <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Active nudges</h1>
          <p className="mt-1 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{unread} unread · reminders that keep your goals moving.</p>
          {error && <p className="mt-1 text-label-sm text-red-600">Could not load goals: {error}</p>}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-hairline bg-light-surface p-1 dark:border-dark-outline dark:bg-dark-surface">
            {filters.map((f) => (
              <button key={f.id} type="button" onClick={() => setFilter(f.id)} className={`rounded-full px-3.5 py-1.5 font-headline text-label-sm transition-colors ${filter === f.id ? 'bg-electric-indigo text-white' : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'}`}>{f.label}</button>
            ))}
          </div>
          <button type="button" onClick={refresh} className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-hairline dark:border-dark-outline text-label-sm text-light-on-surface-variant hover:text-charcoal"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</button>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="xl:col-span-8 flex flex-col gap-3">
          {visible.map((nudge, i) => {
            const meta = typeMeta[nudge.type] || typeMeta['check-in']
            const Icon = meta.icon
            const ChannelIcon = channelIcon[nudge.channel] || Bell
            return (
              <motion.article key={nudge.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className={`rounded-xl border p-4 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] ${nudge.status === 'unread' ? 'border-electric-indigo/25 bg-light-surface dark:bg-dark-surface' : 'border-hairline bg-light-surface/80 dark:border-dark-outline dark:bg-dark-surface/80'}`}>
                <div className="flex gap-3">
                  <span className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${meta.tone}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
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
                      <p className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">{nudge.goal}</p>
                      <div className="flex items-center gap-2">
                        <a href={nudge.href} className="inline-flex items-center gap-1 rounded-full border border-hairline dark:border-dark-outline px-3 py-1.5 font-headline text-label-sm text-electric-indigo hover:border-electric-indigo">Open <ArrowRight className="h-3.5 w-3.5" /></a>
                        {nudge.status !== 'done' && <button type="button" onClick={() => updateStatus(nudge.id, 'done')} className="inline-flex items-center gap-1 rounded-full bg-mint-fill px-3 py-1.5 font-headline text-label-sm text-mint-text"><CheckCircle2 className="h-3.5 w-3.5" /> Done</button>}
                        {nudge.status === 'unread' && <button type="button" onClick={() => updateStatus(nudge.id, 'read')} className="inline-flex items-center gap-1 rounded-full bg-soft-lavender px-3 py-1.5 font-headline text-label-sm text-electric-indigo"><Clock className="h-3.5 w-3.5" /> Mark read</button>}
                        {nudge.status === 'read' && <span className="font-headline text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Read</span>}
                        {nudge.status === 'done' && <span className="font-headline text-label-sm text-mint-text">Completed</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            )
          })}
          {!loading && visible.length === 0 && (
            <div className="rounded-xl border border-dashed border-hairline bg-light-surface p-10 text-center dark:border-dark-outline dark:bg-dark-surface">
              <Bell className="mx-auto mb-3 h-10 w-10 text-light-on-surface-variant" />
              <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{primary ? 'No nudges here' : 'No active goal yet'}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{primary ? "You're caught up for this filter." : 'Create a goal to start receiving progress nudges.'}</p>
              {!primary && <Link to="/describe" className="mt-3 inline-flex items-center gap-1 font-headline text-label-sm text-electric-indigo hover:underline">Create goal <ArrowRight className="h-3.5 w-3.5" /></Link>}
            </div>
          )}
        </section>

        <aside className="xl:col-span-4">
          <div className="rounded-xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
            <h3 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Nudge summary</h3>
            <div className="mt-4 space-y-3">
              <SummaryRow label="Unread" value={items.filter((n) => n.status === 'unread').length} tone="text-electric-indigo" />
              <SummaryRow label="Slipping / overdue" value={items.filter((n) => n.type === 'overdue' || n.type === 'slipping').length} tone="text-blush-text" />
              <SummaryRow label="Streak risks" value={items.filter((n) => n.type === 'streak-risk').length} tone="text-amber-600" />
              <SummaryRow label="Completed" value={items.filter((n) => n.status === 'done').length} tone="text-mint-text" />
            </div>
            <div className="mt-5 rounded-lg bg-shell-surface p-4 dark:bg-dark-surface-variant">
              <p className="font-headline text-label-lg text-charcoal dark:text-dark-on-surface">Integration</p>
              <p className="mt-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Nudges are generated from your goal progress and link directly to the next action.</p>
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
