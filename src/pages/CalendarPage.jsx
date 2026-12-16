import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Flame, Target, MessageSquare, Zap, TrendingUp, RefreshCw, CalendarDays, Download, Link2, Unlink, Cloud } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import { useUserGoals } from '../hooks/useUserGoals'
import { useCurriculumProgress } from '../hooks/useCurriculumProgress'
import { getSavedCurriculum } from '../utils/savedCurriculum'

const SHADES = ['bg-soft-lavender', 'bg-dashed-border', 'bg-dark-primary', 'bg-electric-indigo']
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function CalendarPage() {
  const { user } = useAuth()
  const { goals: dbGoals, curricula: dbCurricula, loading, error, refresh: refreshGoals } = useUserGoals()
  const saved = useMemo(() => getSavedCurriculum(), [])
  const primary = saved || dbCurricula[0] || null
  const active = primary || { id: 'none', months: [] }
  const { curriculumProgress } = useCurriculumProgress(active, primary?.isDbGoal ? primary.goalId : null)

  const [timeframe, setTimeframe] = useState('12w')
  const [integrations, setIntegrations] = useState([])
  const [calendarEvents, setCalendarEvents] = useState([])
  const [busy, setBusy] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  const goalCards = useMemo(() => {
    const cards = []
    if (primary) cards.push({ id: primary.id, title: primary.title, p: curriculumProgress(primary) })
    for (const cur of dbCurricula) {
      if (primary && cur.title === primary.title) continue
      cards.push({ id: cur.id, title: cur.title || 'Goal', p: curriculumProgress(cur) })
    }
    for (const g of dbGoals) {
      if (dbCurricula.some((cur) => cur.title === g.title)) continue
      cards.push({ id: g._id || g.id, title: g.title || 'Goal', p: { pct: 0, done: 0, total: 0, monthsDone: 0, monthsTotal: g.durationMonths || 0 } })
    }
    return cards
  }, [dbGoals, dbCurricula, primary, curriculumProgress])

  const overall = useMemo(() => goalCards.reduce((acc, g) => {
    acc.done += g.p.done || 0
    acc.total += g.p.total || 0
    acc.monthsDone += g.p.monthsDone || 0
    acc.monthsTotal += g.p.monthsTotal || 0
    acc.rewards += g.p.rewards || 0
    return acc
  }, { done: 0, total: 0, monthsDone: 0, monthsTotal: 0, rewards: 0 }), [goalCards])
  const pct = overall.total ? Math.round((overall.done / overall.total) * 100) : 0

  const heatmapCols = useMemo(() => {
    const ratio = pct / 100
    const weeks = timeframe === '30d' ? 5 : 12
    const cols = []
    for (let w = 0; w < weeks; w++) {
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
  }, [pct, timeframe])

  const kpis = [
    { label: 'Total Tasks Done', value: String(overall.done), delta: `${overall.total} tracked`, icon: CheckCircle, iconColor: 'text-mint-text', deltaColor: 'bg-mint-fill text-mint-text' },
    { label: 'Overall Progress', value: `${pct}%`, delta: `${goalCards.length} goals`, icon: Flame, iconColor: 'text-electric-indigo-hover', deltaColor: 'bg-soft-lavender text-light-on-primary-container' },
    { label: 'Months Completed', value: String(overall.monthsDone), delta: `of ${overall.monthsTotal} months`, icon: Target, iconColor: 'text-light-on-surface-variant', deltaColor: 'text-light-on-surface-variant' },
    { label: 'Rewards Unlocked', value: String(overall.rewards), delta: 'Climax completions', icon: MessageSquare, iconColor: 'text-mint-text', deltaColor: 'bg-mint-fill text-mint-text' },
  ]

  const loadIntegrations = async () => {
    try {
      const res = await api.get('/calendar/integrations')
      setIntegrations(Array.isArray(res?.items) ? res.items : [])
    } catch {
      setIntegrations([])
    }
  }

  const loadEvents = async () => {
    try {
      const from = new Date(Date.now() - 30 * 86400000).toISOString()
      const to = new Date(Date.now() + 365 * 86400000).toISOString()
      const res = await api.get(`/calendar/events?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)
      setCalendarEvents(Array.isArray(res?.items) ? res.items : [])
    } catch {
      setCalendarEvents([])
    }
  }

  useEffect(() => {
    loadIntegrations()
    loadEvents()
  }, [])

  const connect = async (provider) => {
    setBusy(provider)
    setStatusMsg('')
    try {
      if (provider === 'telegram') {
        const res = await api.post('/calendar/integrations/telegram/link', {})
        if (res?.deepLink) { window.open(res.deepLink, '_blank'); setStatusMsg('Telegram link generated. Open the bot to finish linking.') }
        else setStatusMsg(res?.error?.message || 'Telegram not configured.')
        await loadIntegrations()
        return
      }
      if (provider === 'whatsapp') {
        const phone = window.prompt('Enter your phone number (with country code):')
        if (!phone) return
        await api.post('/calendar/integrations/whatsapp/opt-in', { phone })
        await loadIntegrations()
        setStatusMsg('WhatsApp/SMS opted in.')
        return
      }
      const endpoint = provider === 'google' ? '/integrations/google-calendar/connect' : '/integrations/microsoft-calendar/connect'
      const res = await api.post(endpoint, {})
      if (res?.url) window.location.href = res.url
      else setStatusMsg(res?.error?.message || 'Calendar provider not configured.')
    } catch (e) {
      setStatusMsg(e?.message || 'Failed to start connection.')
    } finally {
      setBusy('')
    }
  }

  const disconnect = async (provider) => {
    setBusy(provider)
    setStatusMsg('')
    try {
      await api.delete(`/calendar/integrations/${encodeURIComponent(provider)}`)
      await loadIntegrations()
      setStatusMsg(`${provider} disconnected.`)
    } catch (e) {
      setStatusMsg(e?.message || 'Failed to disconnect.')
    } finally {
      setBusy('')
    }
  }

  const sync = async (provider) => {
    setBusy(provider)
    setStatusMsg('')
    try {
      const endpoint = provider === 'google-calendar' ? '/integrations/google-calendar/sync' : null
      if (!endpoint) throw new Error('Sync not available for this provider.')
      const res = await api.post(endpoint, {})
      await loadIntegrations()
      setStatusMsg(res?.message || `Synced ${res?.synced ?? 0} events.`)
    } catch (e) {
      if (e?.code === 'TOKEN_EXPIRED') await loadIntegrations()
      setStatusMsg(e?.message || 'Failed to sync.')
    } finally {
      setBusy('')
    }
  }

  const downloadIcs = async () => {
    // The export endpoint is POST + protected; a bare window.open GET with
    // no Authorization header could never succeed. Fetch it as a blob with
    // the auth header (via api.postBlob) and download the object URL.
    const from = new Date(Date.now() - 30 * 86400000).toISOString()
    const to = new Date(Date.now() + 365 * 86400000).toISOString()
    try {
      const blob = await api.postBlob(`/calendar/export.ics?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, {})
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'goal-disturber.ics'
      document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setStatusMsg('Calendar file downloaded.')
    } catch {
      setStatusMsg('Calendar export failed.')
    }
  }

  const connectedProviders = new Set(integrations.filter((i) => i.status === 'connected').map((i) => i.provider))

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12 flex flex-col gap-8">
      <section aria-label="Insights header" className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Consistency &amp; Pace</h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Progress overview across your active goals.</p>
          {error && <p className="text-label-sm text-red-600">Could not load goals: {error}</p>}
          {statusMsg && <p className="text-label-sm text-electric-indigo">{statusMsg}</p>}
        </div>
        <div className="flex items-center gap-2">
          <div role="tablist" aria-label="Insights timeframe" className="flex items-center gap-1 p-1 rounded-full bg-light-surface border border-hairline dark:border-dark-outline dark:bg-dark-surface">
            {['12w','30d','all'].map((t) => (
              <button key={t} type="button" aria-selected={timeframe === t} onClick={() => setTimeframe(t)} className={`px-3.5 py-1.5 rounded-full font-headline text-label-sm transition-colors ${timeframe === t ? 'bg-electric-indigo text-white' : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant'}`}>
                {t === '12w' ? '12 weeks' : t === '30d' ? '30 days' : 'All time'}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { refreshGoals(); loadIntegrations(); loadEvents(); }} className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-hairline dark:border-dark-outline text-label-sm text-light-on-surface-variant hover:text-charcoal"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</button>
          <button type="button" onClick={downloadIcs} className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-hairline dark:border-dark-outline text-label-sm text-light-on-surface-variant hover:text-charcoal">Export .ics</button>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-12 rounded-2xl border border-hairline bg-light-surface p-5 shadow-[var(--shadow-card)] dark:border-dark-outline dark:bg-dark-surface">
          <h3 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Upcoming events</h3>
          <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Goal starts, month milestones, and check-ins.</p>
          <div className="mt-4 flex flex-col gap-2 max-h-80 overflow-y-auto">
            {calendarEvents.length === 0 && <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No events in range.</p>}
            {calendarEvents.slice(0, 25).map((ev) => (
              <div key={ev.id} className="rounded-lg bg-shell-surface dark:bg-dark-surface-variant px-3 py-2">
                <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface truncate">{ev.title}</p>
                <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{new Date(ev.start).toLocaleString()}</p>
              </div>
            ))}
          </div>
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
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{overall.done} completed items · {pct}% overall</p>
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
              <div className={`flex-1 grid gap-2 ${timeframe === '30d' ? 'grid-cols-5' : 'grid-cols-12'}`}>{heatmapCols}</div>
            </div>
          </motion.section>

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-light-surface border border-hairline rounded-xl p-5 shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:border-dark-outline dark:bg-dark-surface flex flex-col gap-4" aria-label="Per-goal pace">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Monthly pace by goal</h2>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">% of plan completed</span>
            </header>
            <div className="flex flex-col gap-4">
              {goalCards.map((goal, i) => (
                <Link to={`/curriculum?curriculum=${encodeURIComponent(goal.id)}`} key={goal.id}>
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.05 }} className="rounded-md bg-shell-surface border border-hairline p-4 flex flex-col gap-2 dark:border-dark-outline dark:bg-dark-surface-variant hover:border-electric-indigo/40 transition">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{goal.title}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{goal.p.done || 0} of {goal.p.total || 0} items · {goal.p.monthsDone || 0}/{goal.p.monthsTotal || 0} months done</p>
                      </div>
                      <span className="font-headline text-label-lg tabular-nums text-electric-indigo-hover">{goal.p.pct || 0}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-soft-lavender overflow-hidden">
                      <div className="h-full rounded-full bg-electric-indigo" style={{ width: `${goal.p.pct || 0}%` }} />
                    </div>
                  </motion.div>
                </Link>
              ))}
              {!loading && goalCards.length === 0 && <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No goals yet. <Link to="/describe" className="text-electric-indigo hover:underline">Create one</Link>.</p>}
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
              <h3 className="font-headline text-headline-md">{pct >= 50 ? 'Strong momentum' : 'Keep building momentum'}</h3>
            </div>
            <p className="font-body text-body-sm text-light-on-primary/90">You have completed {overall.done} of {overall.total} tracked items across {goalCards.length} goals.</p>
            <Link to="/today" className="w-full py-2.5 px-4 rounded-full bg-light-surface text-electric-indigo hover:bg-soft-lavender font-headline inline-flex items-center justify-center">
              <span className="text-label-lg">Open Today&apos;s Queue</span>
            </Link>
          </motion.section>
        </aside>
      </main>
    </div>
  )
}

