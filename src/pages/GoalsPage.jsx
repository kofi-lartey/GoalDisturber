import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Target, Calendar, BookOpen, Trophy, Plus, Clock, CheckCircle2, Sparkles, Search, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { curricula } from '../data/curriculum.ai-ml'
import { useCurriculumProgress } from '../hooks/useCurriculumProgress'
import { getSystemConfig } from '../config/system'
import { ProgressBar, ProgressRing } from '../components/curriculum/Progress'

const STORAGE_KEY = 'goal-disturber-saved-goal'

function loadSavedGoal() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.plan) || parsed.plan.length === 0) return null
    return parsed
  } catch { return null }
}

function buildUserGoals(saved, user) {
  const goals = []
  if (saved) {
    const meta = saved.meta || {}
    const plan = saved.plan || []
    const totalItems = plan.reduce((n, m) => n + (m.tasks?.length || 0) + (m.quizzes?.length || 0) + (m.projects?.length || 0) + (m.rewards?.length || 0) + (m.weeks?.length || 0) * 3, 0)
    goals.push({
      id: 'saved-goal',
      title: meta.goalTitle || meta.title || plan[0]?.title || 'My Goal',
      category: meta.category || 'General',
      level: meta.level || 'Beginner',
      durationMonths: meta.duration || plan.length || 0,
      visibility: meta.visibility || 'private',
      savedAt: saved.savedAt || null,
      planMonths: plan.length,
      totalItems,
      ownerEmail: user?.email || '',
      ownerName: user?.name || '',
      // Link to curriculum overview / first month detail for this goal's curriculum
      href: '#curriculum',
      detailHref: '#curriculum',
      kind: 'saved',
    })
  }
  return goals
}

export default function GoalsPage() {
  const { user } = useAuth()
  const { overallAll, monthProgress } = useCurriculumProgress()
  const config = useMemo(() => getSystemConfig(), [])
  const [saved, setSaved] = useState(() => loadSavedGoal())
  const [query, setQuery] = useState('')

  useEffect(() => {
    const refresh = () => setSaved(loadSavedGoal())
    window.addEventListener('focus', refresh)
    window.addEventListener('hashchange', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('hashchange', refresh)
    }
  }, [])

  const goals = useMemo(() => buildUserGoals(saved, user), [saved, user])

  const curriculumGoals = useMemo(() => curricula.map((cur) => {
    let total=0, done=0, rewards=0, monthsDone=0;
    for (const m of cur.months) { const mp = monthProgress(m); total+=mp.total; done+=mp.done; if(mp.rewardUnlocked) rewards++; if(mp.pct===100) monthsDone++; }
    const pct = total ? Math.round((done/total)*100) : 0;
    return { ...cur, pct, done, total, rewards, monthsDone, monthsTotal: cur.months.length };
  }), [monthProgress])

  const q = query.trim().toLowerCase()
  const filteredGoals = useMemo(() => {
    if (!q) return goals
    return goals.filter((g) => [g.title, g.category, g.level, g.visibility].some((v) => String(v || '').toLowerCase().includes(q)))
  }, [goals, q])

  const filteredCurriculumGoals = useMemo(() => {
    if (!q) return curriculumGoals
    return curriculumGoals.map((cur) => {
      const goalMatch = [cur.title, cur.subtitle].some((v) => String(v || '').toLowerCase().includes(q))
      const months = cur.months.filter((m) => [m.title, m.goal].some((v) => String(v || '').toLowerCase().includes(q)))
      if (goalMatch) return { ...cur, _matchedMonths: cur.months }
      if (months.length) return { ...cur, _matchedMonths: months }
      return null
    }).filter(Boolean)
  }, [curriculumGoals, q])

  const name = user?.name?.split(/\s+/)[0] || 'there'

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <motion.header initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{name}'s workspace</p>
            <h1 className="mt-1 font-headline text-2xl sm:text-3xl font-semibold text-charcoal dark:text-dark-on-surface">Goals</h1>
            <p className="mt-2 max-w-2xl text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              All goals associated with your account. Open a goal to view its curriculum and track progress.
            </p>
          </div>
          <a href="#describe" className="inline-flex items-center gap-2 self-start rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-sm text-white hover:bg-electric-indigo-hover">
            <Plus className="h-4 w-4" /> New goal
          </a>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3">
            <p className="text-[11px] font-headline uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">Goals</p>
            <p className="mt-1 font-headline text-title-md text-charcoal dark:text-dark-on-surface">{overallAll.goalsTotal}</p>
          </div>
          <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3">
            <p className="text-[11px] font-headline uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">Overall</p>
            <p className="mt-1 font-headline text-title-md text-charcoal dark:text-dark-on-surface">{overallAll.pct}%</p>
          </div>
          <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3">
            <p className="text-[11px] font-headline uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">Items done</p>
            <p className="mt-1 font-headline text-title-md text-charcoal dark:text-dark-on-surface">{overallAll.done}/{overallAll.total}</p>
          </div>
          <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3">
            <p className="text-[11px] font-headline uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">Rewards</p>
            <p className="mt-1 font-headline text-title-md text-charcoal dark:text-dark-on-surface">{overallAll.rewards}</p>
          </div>
        </div>
        <div className="mt-4">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search goals (e.g. Photoshop, AI, Python)..."
              className="w-full rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant py-2.5 pl-9 pr-9 font-body text-body-sm text-charcoal dark:text-dark-on-surface outline-none transition focus:border-electric-indigo focus:ring-4 focus:ring-electric-indigo/10"
              aria-label="Search goals"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-black/5 dark:text-dark-on-surface-variant dark:hover:bg-white/5" aria-label="Clear search">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          {q && <p className="mt-2 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Showing results for "{query.trim()}".</p>}
        </div>
      </motion.header>

      {/* User-created/saved goals */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">Your goals</h2>
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Goals you created and saved.</p>
          </div>
          <span className="rounded-full bg-shell-surface dark:bg-dark-surface-variant px-2.5 py-1 text-label-xs font-headline text-light-on-surface-variant dark:text-dark-on-surface-variant">{filteredGoals.length}</span>
        </div>

        {filteredGoals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-electric-indigo/30 bg-electric-indigo/[0.04] p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="mt-3 font-headline text-title-md text-charcoal dark:text-dark-on-surface">{q ? 'No matching saved goals' : 'No saved goals yet'}</h3>
            <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{q ? 'Try a different search term.' : 'Create a goal and save its plan. It will appear here for your account.'}</p>
            <a href="#describe" className="mt-4 inline-flex items-center gap-2 rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-sm text-white hover:bg-electric-indigo-hover">
              <Plus className="h-4 w-4" /> Create your first goal
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredGoals.map((g, idx) => (
              <motion.button
                key={g.id}
                type="button"
                onClick={() => { window.location.hash = g.detailHref.replace(/^#/, '') }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="group flex flex-col rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-5 text-left shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-lg hover:border-electric-indigo/40 focus:outline-none focus:ring-4 focus:ring-electric-indigo/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric-indigo text-white">
                      <Target className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-label-xs font-headline uppercase tracking-wider text-electric-indigo">{g.category}</p>
                      <h3 className="font-headline text-title-sm sm:text-title-md text-charcoal dark:text-dark-on-surface leading-snug line-clamp-2">{g.title}</h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-soft-lavender dark:bg-dark-primary-container px-2.5 py-1 text-[11px] font-headline text-electric-indigo dark:text-dark-primary capitalize">{g.visibility}</span>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{g.durationMonths} months</span>
                  <span className="inline-flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{g.planMonths} month plan</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{g.level}</span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-hairline dark:border-dark-outline pt-3">
                  <span className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {g.ownerName ? `For ${g.ownerName}` : 'Your goal'}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-headline text-label-sm text-electric-indigo">
                    Open curriculum <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </section>

      {/* Curriculum goals */}
      <section>
        <div className="mb-3">
          <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">Curriculum goals</h2>
          <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Learning goals available to your account. Click a goal to open its curriculum.</p>
        </div>

        <div className="flex flex-col gap-4">
          {filteredCurriculumGoals.length === 0 && (
            <div className="rounded-2xl border border-dashed border-hairline dark:border-dark-outline p-6 text-center text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No curriculum goals match "{query.trim()}".
            </div>
          )}
          {filteredCurriculumGoals.map((cur, ci) => (
            <motion.div key={cur.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ci * 0.04 }} className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-5 shadow-[var(--shadow-card)]">
              <button type="button" onClick={() => { window.location.hash = `curriculum?curriculum=${encodeURIComponent(cur.id)}` }} className="group w-full text-left focus:outline-none">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-navy text-white dark:bg-dark-primary-container dark:text-dark-primary">
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-label-xs font-headline uppercase tracking-wider text-electric-indigo">Curriculum goal</p>
                      <h3 className="font-headline text-title-md sm:text-title-lg text-charcoal dark:text-dark-on-surface">{cur.title}</h3>
                      <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{cur.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <ProgressRing value={cur.pct} size={60} stroke={6} />
                    <div>
                      <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{cur.pct}% complete</p>
                      <p className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{cur.done}/{cur.total} items</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-label-xs">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Completion rate</span>
                    <span className="font-headline text-charcoal dark:text-dark-on-surface">{cur.pct}%</span>
                  </div>
                  <ProgressBar value={cur.pct} />
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-hairline dark:border-dark-outline pt-3">
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{cur.monthsTotal} months</span>
                    <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" />{cur.monthsDone}/{cur.monthsTotal} months done</span>
                    <span className="inline-flex items-center gap-1"><Trophy className="h-3.5 w-3.5 text-amber-500" />{cur.rewards} rewards unlocked</span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-headline text-label-sm text-electric-indigo">
                    Open curriculum <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </button>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {(cur._matchedMonths || cur.months).map((m, idx) => {
                  const mp = monthProgress(m)
                  const isDone = mp.pct === 100
                  const isActive = mp.pct > 0 && mp.pct < 100
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => { window.location.hash = `curriculum-month?month=${m.id}&curriculum=${encodeURIComponent(cur.id)}` }}
                      className="group flex items-center gap-4 rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface/40 dark:bg-dark-surface-variant/30 p-3 sm:p-4 text-left transition hover:border-electric-indigo/40 hover:bg-shell-surface dark:hover:bg-dark-surface-variant/60 focus:outline-none focus:ring-4 focus:ring-electric-indigo/10"
                    >
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-headline text-label-sm text-white ${isDone ? 'bg-emerald-500' : isActive ? 'bg-electric-indigo' : 'bg-slate-navy/60 dark:bg-dark-primary-container dark:text-dark-primary'}`}>
                        {isDone ? <CheckCircle2 className="h-4 w-4" /> : m.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface truncate">Month {m.number}: {m.title}</p>
                          <span className="shrink-0 font-headline text-label-xs text-electric-indigo tabular-nums">{mp.pct}%</span>
                        </div>
                        <div className="mt-2">
                          <ProgressBar value={mp.pct} size="sm" />
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant transition group-hover:text-electric-indigo group-hover:translate-x-0.5" />
                    </button>
                  )
                })}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
