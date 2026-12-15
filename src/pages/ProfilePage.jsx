import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { UserRound, Target, Flame, CheckCircle2, Trophy, CalendarDays, Settings, MessageCircle, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCurriculumProgress } from '../hooks/useCurriculumProgress'
import { useUserGoals } from '../hooks/useUserGoals'
import { getSavedCurriculum } from '../utils/savedCurriculum'
import { Link } from 'react-router-dom'

export default function ProfilePage() {
  const { user } = useAuth()
  const name = user?.name || user?.fullName || user?.nickname || 'User'
  const email = user?.email || ''
  const { curricula: dbCurricula } = useUserGoals()
  const saved = useMemo(() => getSavedCurriculum(), [])
  const primary = saved || dbCurricula[0] || null
  const active = primary || { id: 'none', months: [] }
  const { curriculumProgress } = useCurriculumProgress(active, primary?.isDbGoal ? primary.goalId : null)

  // Previously this page rendered the static demo curricula as the user's
  // goals/stats regardless of account. Use the saved/DB goals instead.
  const goals = useMemo(() => {
    const list = []
    if (primary) list.push(primary)
    for (const cur of dbCurricula) {
      if (primary && cur.title === primary.title) continue
      list.push(cur)
    }
    return list.map((c) => ({ ...c, p: curriculumProgress(c) }))
  }, [dbCurricula, primary, curriculumProgress])
  const overallAll = useMemo(() => {
    const done = goals.reduce((s, g) => s + (g.p.done || 0), 0)
    const total = goals.reduce((s, g) => s + (g.p.total || 0), 0)
    const rewards = goals.reduce((s, g) => s + (g.p.rewards || 0), 0)
    return { goalsTotal: goals.length, done, total, rewards, pct: total ? Math.round((done / total) * 100) : 0 }
  }, [goals])
  const activity = useMemo(() => {
    const items = []
    for (const g of goals) {
      if (g.p.done > 0) items.push({ id: g.id + '-progress', text: `${g.p.done} items completed in ${g.title}`, time: `${g.p.pct}% complete` })
      if (g.p.rewards > 0) items.push({ id: g.id + '-reward', text: `${g.p.rewards} reward(s) unlocked in ${g.title}`, time: 'Milestone' })
    }
    if (items.length === 0) items.push({ id: 'empty', text: 'No activity yet. Start a goal to build your streak.', time: 'Now' })
    return items.slice(0, 5)
  }, [goals])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:px-8 lg:py-12">
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline bg-light-surface p-6 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="inline-flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary">
              {user?.profileImage?.secureUrl ? (
                <img src={user.profileImage.secureUrl} alt={name} className="h-full w-full object-cover" />
              ) : (
                <UserRound className="h-8 w-8" />
              )}
            </div>
            <div>
              <p className="font-headline text-label-sm uppercase tracking-[0.18em] text-electric-indigo">Accountability profile</p>
              <h1 className="font-display text-headline-lg text-charcoal dark:text-dark-on-surface">{name}</h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{email || 'Building consistency, one disturbed day at a time.'}</p>
            </div>
          </div>
          <Link to="/settings" className="inline-flex items-center gap-2 self-start rounded-full border border-hairline px-4 py-2 font-headline text-label-sm text-charcoal hover:bg-soft-lavender dark:border-dark-outline dark:text-dark-on-surface dark:hover:bg-dark-primary-container">
            <Settings className="h-4 w-4" /> Settings
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={Target} label="Active goals" value={String(overallAll.goalsTotal)} />
          <Stat icon={CheckCircle2} label="Tasks done" value={String(overallAll.done)} />
          <Stat icon={Flame} label="Overall progress" value={`${overallAll.pct}%`} />
          <Stat icon={Trophy} label="Rewards unlocked" value={String(overallAll.rewards)} />
        </div>
      </motion.section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="xl:col-span-7 rounded-2xl border border-hairline bg-light-surface p-6 dark:border-dark-outline dark:bg-dark-surface">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Active goals</h2>
            <Link to="/goals" className="inline-flex items-center gap-1 font-headline text-label-sm text-electric-indigo hover:underline">All goals <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="mt-4 space-y-4">
            {goals.length === 0 && <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No goals yet. <Link to="/describe" className="text-electric-indigo hover:underline">Create your first goal</Link>.</p>}
            {goals.map((g) => (
              <Link key={g.id} to={`/curriculum?curriculum=${encodeURIComponent(g.id)}`} className="block rounded-xl border border-hairline bg-shell-surface p-4 dark:border-dark-outline dark:bg-dark-surface-variant hover:border-electric-indigo/40 transition">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface truncate">{g.title}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{g.p.monthsDone}/{g.p.monthsTotal} months · {g.p.done}/{g.p.total} items</p>
                  </div>
                  <span className="font-headline text-label-lg text-electric-indigo tabular-nums">{g.p.pct}%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-soft-lavender overflow-hidden">
                  <div className="h-full rounded-full bg-electric-indigo" style={{ width: `${g.p.pct}%` }} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <aside className="xl:col-span-5 flex flex-col gap-6">
          <div className="rounded-2xl border border-hairline bg-light-surface p-6 dark:border-dark-outline dark:bg-dark-surface">
            <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Recent activity</h2>
            <div className="mt-4 space-y-4">
              {activity.map((a) => (
                <div key={a.id} className="flex gap-3">
                  <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary"><CalendarDays className="h-4 w-4" /></span>
                  <div>
                    <p className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">{a.text}</p>
                    <p className="font-body text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-navy p-6 text-white">
            <div className="flex items-center gap-2"><MessageCircle className="h-5 w-5 text-dark-secondary" /><h2 className="font-headline text-headline-md">Accountability</h2></div>
            <p className="mt-2 font-body text-body-sm text-white/80">Share progress, stay consistent, and keep your goals visible.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/wall" className="rounded-full bg-electric-indigo px-4 py-2 font-headline text-label-sm text-white hover:bg-electric-indigo-hover">Open Goal Wall</Link>
              <Link to="/nudges" className="rounded-full bg-white/10 px-4 py-2 font-headline text-label-sm text-white hover:bg-white/20">View nudges</Link>
            </div>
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
