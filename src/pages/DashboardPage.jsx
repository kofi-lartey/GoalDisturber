import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Target, ArrowRight, AlertCircle, CalendarDays, Bell, Flag, TrendingUp, BookOpen, ListChecks, CheckCircle2, RefreshCw } from 'lucide-react'
import { BentoCard, WeeklyStrip, TimeSlot, CheckInCard, FocusCard, MetricCard, WallSpotlightCard } from '../components/dashboard'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useUserGoals } from '../hooks/useUserGoals'
import { useCurriculumProgress, monthItems } from '../hooks/useCurriculumProgress'
import { getSavedCurriculum } from '../utils/savedCurriculum'
import { buildAlerts, buildNudges } from '../utils/goalInsights'

function greetingForHour(hour) {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}
function formatMonthYear(date) { return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) }

function flattenFromCurriculum(cur, isDone, limit = 5) {
  const out = []
  if (!cur?.months) return out
  for (const month of cur.months) {
    for (const item of monthItems(month)) {
      if (!isDone(item.id)) {
        out.push({ id: item.id, title: item.title, type: item.type, curriculumId: cur.id, curriculumTitle: cur.title, monthId: month.id, monthNumber: month.number, monthTitle: month.title })
        if (out.length >= limit) return out
      }
    }
  }
  return out
}

export default function DashboardPage() {
  const { user: authUser } = useAuth()
  const navigate = useNavigate()
  const { goals: dbGoals, curricula: dbCurricula, loading, error, refresh } = useUserGoals()
  const saved = useMemo(() => getSavedCurriculum(), [])
  // sessionStorage only survives in the tab that created the goal; on a new
  // tab/device (e.g. the live site) fall back to the goal fetched from the API.
  const primary = saved || dbCurricula[0] || null
  const activeCurriculum = primary || { id: 'none', title: 'No goal', months: [] }
  const { monthProgress, curriculumProgress, isDone } = useCurriculumProgress(activeCurriculum, primary?.isDbGoal ? primary.goalId : null)
  const now = new Date()
  const greeting = greetingForHour(now.getHours())
  const user = authUser?.name?.split(/\s+/)[0] || 'there'

  const goals = useMemo(() => {
    const list = []
    if (primary) list.push({ ...primary, p: curriculumProgress(primary) })
    for (const cur of dbCurricula) {
      if (primary && cur.title === primary.title) continue
      list.push({ ...cur, p: curriculumProgress(cur) })
    }
    for (const g of dbGoals) {
      if (dbCurricula.some((cur) => cur.title === g.title)) continue
      list.push({ id: g._id || g.id, title: g.title || 'Goal', p: { pct: 0, done: 0, total: 0, monthsDone: 0, monthsTotal: g.durationMonths || 0 }, months: [] })
    }
    return list
  }, [dbGoals, dbCurricula, primary, curriculumProgress])

  const activeGoal = goals[0] || null
  const activeMonth = useMemo(() => {
    if (!activeGoal?.months?.length) return null
    return activeGoal.months.find((m) => monthProgress(m).pct < 100) || activeGoal.months[activeGoal.months.length - 1]
  }, [activeGoal, monthProgress])
  const nextItems = useMemo(() => flattenFromCurriculum(primary, isDone, 5), [primary, isDone])
  const alerts = useMemo(() => primary ? buildAlerts({ curriculaList: [primary], monthProgress, isDone, userName: user }) : [], [primary, monthProgress, isDone, user])
  const nudges = useMemo(() => primary ? buildNudges({ curriculaList: [primary], monthProgress, isDone, userName: user }) : [], [primary, monthProgress, isDone, user])

  const topAlert = alerts[0]
  const currentMonthProgress = activeMonth ? monthProgress(activeMonth) : null

  const goNudges = () => navigate('/nudges')
  const goGoals = () => navigate('/goals')
  const goWall = () => navigate('/wall')

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12 flex flex-col gap-8">
      <section aria-label="Welcome and quick workflow" className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-3 lg:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-3xl leading-tight text-charcoal dark:text-dark-on-surface lg:text-4xl">
              {greeting},<br />
              <span className="inline-flex items-center gap-2"><span>{user}!</span></span>
            </h1>
            <button type="button" onClick={refresh} className="inline-flex items-center gap-2 rounded-full border border-hairline dark:border-dark-outline px-3 py-2 text-label-sm text-light-on-surface-variant hover:text-charcoal"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</button>
          </div>
          <p className="max-w-md text-body-md text-pretty text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Turn goals into monthly checklists. We disturb you until it&apos;s done.
          </p>
          {error && <p className="text-label-sm text-red-600">Could not load goals: {error}</p>}
          {topAlert && (
            <Link to={topAlert.href} className="inline-flex items-center gap-2 rounded-xl border border-electric-indigo/30 bg-electric-indigo/5 px-3 py-2 text-label-sm text-electric-indigo transition hover:bg-electric-indigo/10">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="truncate">{topAlert.title}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          )}
        </motion.div>

        <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-4 lg:col-span-8">
          <BentoCard variant="interactive" icon={Target} iconBg="electric-indigo" to="/goals" aria-label="Open goals" />
          <BentoCard variant="default" icon={BookOpen} iconBg="soft-lavender" title="Open curriculum" subtitle="Step 1 · Learn & do" to={activeGoal ? `/curriculum?curriculum=${encodeURIComponent(activeGoal.id)}` : '/curriculum'} />
          <BentoCard variant="default" icon={ListChecks} iconBg="soft-lavender" title="Today's focus" subtitle="Step 2 · Complete tasks" to="/today" />
          <BentoCard variant="default" icon={Bell} iconBg="soft-lavender" title="Nudges & alerts" subtitle="Step 3 · Stay on track" to="/nudges" />
        </div>
      </section>

      <section aria-label="Disturbances, monthly focus, and schedule" className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-12">
        <article className="flex flex-col gap-3 rounded-2xl border border-hairline bg-light-surface p-4 shadow-[var(--shadow-card)] dark:border-dark-outline dark:bg-dark-surface lg:col-span-4">
          <header className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Disturbances</h2>
            <Link to="/alerts" className="text-label-sm font-headline text-electric-indigo hover:underline">View all</Link>
          </header>
          {alerts.length > 0 ? (
            <div className="flex flex-col gap-2">
              {alerts.slice(0, 3).map((a) => (
                <Link key={a.id} to={a.href} className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3 hover:border-electric-indigo/40 transition">
                  <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{a.title}</p>
                  <p className="mt-1 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">{a.detail}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-mint-fill/40 p-4 text-center">
              <CheckCircle2 className="mx-auto h-6 w-6 text-mint-text" />
              <p className="mt-2 font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{primary ? 'Nothing slipping' : 'No active goal yet'}</p>
              <p className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{primary ? "You're on track." : 'Create a goal to start tracking.'}</p>
            </div>
          )}
          <CheckInCard title="Daily check-in" source="GoalDisturber" message={nextItems[0] ? `Hey ${user}, next up: ${nextItems[0].title}` : `Hey ${user}, ${primary ? 'you are all caught up.' : 'pick a goal to start today.'}`} onMenuClick={goNudges} />
        </article>

        {activeGoal && activeMonth ? (
          <FocusCard
            role="Active goal"
            month={`Month ${activeMonth.number} of ${activeGoal.months.length}`}
            title={activeMonth.title}
            status={currentMonthProgress?.pct === 100 ? 'Done' : currentMonthProgress?.pct > 0 ? 'In progress' : 'Not started'}
            priority={currentMonthProgress?.pct < 50 ? 'High' : 'Normal'}
            assignee={user}
            assigneeInitial={user[0]}
            onEdit={() => { navigate(`/curriculum-month?month=${activeMonth.id}&curriculum=${encodeURIComponent(activeGoal.id)}`) }}
            onAddTask={() => { navigate(`/curriculum-checklist?month=${activeMonth.id}&curriculum=${encodeURIComponent(activeGoal.id)}`) }}
            onMenuClick={goGoals}
            className="lg:col-span-4"
          />
        ) : (
          <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-light-surface p-4 shadow-[var(--shadow-card)] dark:border-dark-outline dark:bg-dark-surface lg:col-span-4">
            <header><span className="text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">This month</span><h2 className="mt-1 font-headline text-headline-md">No active goal yet</h2></header>
            <Link to="/describe" className="inline-flex items-center justify-center gap-2 rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-sm text-white transition hover:bg-electric-indigo-hover">Create goal <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
        )}

        <article className="flex flex-col gap-3 rounded-2xl border border-hairline bg-light-surface p-4 shadow-[var(--shadow-card)] dark:border-dark-outline dark:bg-dark-surface lg:col-span-4">
          <header className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md tabular-nums text-charcoal dark:text-dark-on-surface">{formatMonthYear(now)}</h2>
            <Link to="/calendar" className="text-label-sm font-headline text-electric-indigo hover:underline">Calendar</Link>
          </header>
          <div className="overflow-x-auto pb-1"><WeeklyStrip currentDate={now} /></div>
          <div className="flex flex-col gap-2">
            <TimeSlot time="08:30 AM" icon={Bell} title="Morning check-in" subtitle="Daily nudge" onMenuClick={goNudges} />
            <TimeSlot time="08:00 PM" icon={Flag} title="Evening review" subtitle="Goal check" onMenuClick={() => navigate('/alerts')} />
          </div>
        </article>
      </section>

      <section aria-label="Today's tasks, reminders, and progress" className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <article className="flex flex-col gap-4 rounded-2xl border border-hairline bg-light-surface p-5 shadow-[var(--shadow-card)] dark:border-dark-outline dark:bg-dark-surface lg:col-span-5">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Today&apos;s tasks</h2>
              <p className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Next incomplete items from your goal</p>
            </div>
            <Link to="/today" className="text-label-sm font-headline text-electric-indigo hover:underline">Open Today</Link>
          </header>
          <div className="flex flex-col gap-2">
            {nextItems.length > 0 ? nextItems.slice(0, 4).map((t) => (
              <Link key={t.id} to={`/curriculum-month?month=${t.monthId}&curriculum=${encodeURIComponent(t.curriculumId)}`} className="flex items-start justify-between gap-3 rounded-xl border border-hairline dark:border-dark-outline p-3 hover:border-electric-indigo/40 transition">
                <div className="min-w-0">
                  <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface line-clamp-2">{t.title}</p>
                  <p className="mt-1 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{t.curriculumTitle} · Month {t.monthNumber}</p>
                </div>
                <span className="shrink-0 rounded-full bg-soft-lavender dark:bg-dark-primary-container px-2 py-0.5 text-[10px] font-headline text-electric-indigo dark:text-dark-primary uppercase">{t.type}</span>
              </Link>
            )) : (
              <div className="rounded-xl bg-mint-fill/40 p-4 text-center text-label-sm text-mint-text">{primary ? 'All caught up. Open a goal to plan more.' : 'No goal yet. Create one to see tasks here.'}</div>
            )}
          </div>
        </article>

        <div className="lg:col-span-3 rounded-2xl border border-hairline bg-light-surface p-5 shadow-[var(--shadow-card)] dark:border-dark-outline dark:bg-dark-surface flex flex-col justify-between gap-4">
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-electric-indigo/10 text-electric-indigo"><TrendingUp className="h-5 w-5" /></div>
            <h3 className="mt-3 font-headline text-title-md text-charcoal dark:text-dark-on-surface">Stay disturbed</h3>
            <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Daily nudges and alerts keep goals moving.</p>
          </div>
          <Link to="/nudges" className="inline-flex items-center justify-center gap-2 rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-sm text-white hover:bg-electric-indigo-hover">Open nudges <ArrowRight className="h-4 w-4" /></Link>
        </div>

        <div className="flex flex-col justify-between gap-3 lg:col-span-4">
          <div className="grid grid-cols-2 gap-3">
            {goals.slice(0, 2).map((g) => (
              <MetricCard key={g.id} title={g.title} subtitle={`${g.p.monthsDone || 0}/${g.p.monthsTotal || 0} months`} progress={g.p.pct || 0} progressColor="electric-indigo" label={`${g.p.pct || 0}%`} />
            ))}
            {goals.length === 0 && <div className="rounded-xl border border-hairline p-4 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No goals yet</div>}
          </div>
          <WallSpotlightCard name={user} role={activeMonth ? `Month ${activeMonth.number} · ${activeMonth.title}` : 'Get started'} imageUrl={authUser?.profileImage?.secureUrl || null} onEdit={() => {}} onViewGoal={() => { navigate(activeGoal ? `/curriculum?curriculum=${encodeURIComponent(activeGoal.id)}` : '/goals') }} onOpenWall={goWall} />
        </div>
      </section>
    </div>
  )
}
