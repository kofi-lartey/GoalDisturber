import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Target, Calendar, BookOpen, Plus, Clock, Search, X, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'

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

function mapDbGoal(g) {
  const planMonths = Array.isArray(g?.plan?.months) ? g.plan.months.length : (g.durationMonths || 0)
  return {
    id: g._id || g.id,
    title: g.title || 'Untitled goal',
    category: g.category || 'General',
    level: g.level || 'Beginner',
    durationMonths: g.durationMonths || planMonths || 0,
    visibility: g.visibility || 'private',
    planMonths,
    ownerName: '',
    href: `/curriculum?curriculum=${encodeURIComponent(g._id || g.id)}`,
    detailHref: `/curriculum?curriculum=${encodeURIComponent(g._id || g.id)}`,
    kind: 'db',
  }
}

function mapSavedGoal(saved, user) {
  const meta = saved.meta || {}
  const plan = saved.plan || []
  return {
    id: 'saved-goal',
    title: meta.goalTitle || meta.rawText || meta.title || plan[0]?.title || 'My Goal',
    category: meta.category || 'General',
    level: meta.level || 'Beginner',
    durationMonths: meta.duration || plan.length || 0,
    visibility: meta.visibility || 'private',
    planMonths: plan.length,
    ownerName: user?.name || '',
    href: '/curriculum?curriculum=saved',
    detailHref: '/curriculum?curriculum=saved',
    kind: 'saved',
  }
}

export default function GoalsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [saved, setSaved] = useState(() => loadSavedGoal())
  const [dbGoals, setDbGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const refresh = () => setSaved(loadSavedGoal())
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const res = await api.get('/goals?status=active&limit=100')
        const items = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : []
        if (alive) setDbGoals(items.map(mapDbGoal))
      } catch {
        if (alive) setDbGoals([])
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => { alive = false }
  }, [])

  const goals = useMemo(() => {
    const list = [...dbGoals]
    if (saved) {
      const local = mapSavedGoal(saved, user)
      if (!list.some((g) => g.title === local.title && g.kind === 'db')) list.unshift(local)
    }
    return list
  }, [dbGoals, saved, user])

  const deleteGoal = async (g) => {
    if (!window.confirm('Delete this goal? This cannot be undone.')) return
    if (g.kind === 'saved') {
      try {
        sessionStorage.removeItem(STORAGE_KEY)
        sessionStorage.removeItem('goal-disturber-parse-draft')
        sessionStorage.removeItem('goal-disturber-ai-answer')
        sessionStorage.removeItem('goal-disturber-description')
      } catch {}
      setSaved(null)
      return
    }
    try {
      await api.delete(`/goals/${encodeURIComponent(g.id)}`)
      setDbGoals((prev) => prev.filter((x) => x.id !== g.id))
    } catch (e) {
      window.alert(e?.message || 'Failed to delete goal')
    }
  }

  const q = query.trim().toLowerCase()
  const filteredGoals = useMemo(() => {
    if (!q) return goals
    return goals.filter((g) => [g.title, g.category, g.level, g.visibility].some((v) => String(v || '').toLowerCase().includes(q)))
  }, [goals, q])

  const name = user?.name?.split(/\s+/)[0] || 'there'

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <motion.header initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{name}'s workspace</p>
            <h1 className="mt-1 font-headline text-2xl sm:text-3xl font-semibold text-charcoal dark:text-dark-on-surface">Goals</h1>
            <p className="mt-2 max-w-2xl text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Your goals from your account. Open a goal to view its plan and track progress.
            </p>
          </div>
          <Link to="/describe" className="inline-flex items-center gap-2 self-start rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-sm text-white hover:bg-electric-indigo-hover">
            <Plus className="h-4 w-4" /> New goal
          </Link>
        </div>
        <div className="mt-4">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your goals..."
              className="w-full rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant py-2.5 pl-9 pr-9 font-body text-body-sm text-charcoal dark:text-dark-on-surface outline-none transition focus:border-electric-indigo focus:ring-4 focus:ring-electric-indigo/10"
              aria-label="Search goals"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-black/5 dark:text-dark-on-surface-variant dark:hover:bg-white/5" aria-label="Clear search">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
        </div>
      </motion.header>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">Your goals</h2>
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{loading ? 'Loading goals...' : 'Goals you created and saved.'}</p>
          </div>
          <span className="rounded-full bg-shell-surface dark:bg-dark-surface-variant px-2.5 py-1 text-label-xs font-headline text-light-on-surface-variant dark:text-dark-on-surface-variant">{filteredGoals.length}</span>
        </div>

        {!loading && filteredGoals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-electric-indigo/30 bg-electric-indigo/[0.04] p-6 sm:p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="mt-3 font-headline text-title-md text-charcoal dark:text-dark-on-surface">{q ? 'No matching goals' : 'No goals yet'}</h3>
            <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{q ? 'Try a different search term.' : 'Create a goal and save its plan. It will appear here for your account.'}</p>
            <Link to="/describe" className="mt-4 inline-flex items-center gap-2 rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-sm text-white hover:bg-electric-indigo-hover">
              <Plus className="h-4 w-4" /> Create your first goal
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredGoals.map((g, idx) => (
              <motion.div
                key={g.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="group flex flex-col rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-5 text-left shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-lg hover:border-electric-indigo/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <button type="button" onClick={() => { navigate(g.detailHref) }} className="flex items-center gap-3 min-w-0 text-left focus:outline-none">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric-indigo text-white">
                      <Target className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-label-xs font-headline uppercase tracking-wider text-electric-indigo">{g.category}</p>
                      <h3 className="font-headline text-title-sm sm:text-title-md text-charcoal dark:text-dark-on-surface leading-snug line-clamp-2">{g.title}</h3>
                    </div>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="rounded-full bg-soft-lavender dark:bg-dark-primary-container px-2.5 py-1 text-[11px] font-headline text-electric-indigo dark:text-dark-primary capitalize">{g.visibility}</span>
                    <button type="button" onClick={() => deleteGoal(g)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-light-on-surface-variant hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20" aria-label="Delete goal" title="Delete goal">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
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
                  <button type="button" onClick={() => { navigate(g.detailHref) }} className="inline-flex shrink-0 items-center gap-1 font-headline text-label-sm text-electric-indigo hover:underline">
                    Open plan <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
