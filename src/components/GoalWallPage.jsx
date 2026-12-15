import { useEffect, useMemo, useState } from 'react'
import { LayoutGrid, Search, X } from 'lucide-react'
import { FEATURED_GOALS as sampleGoals } from '../data/goals.unified'
import GoalCard from './GoalCard'
import Navbar from './Navbar'
import Footer from './Footer'
import PublicPageShell from './PublicPageShell'
import { api } from '../lib/api'
import { resolveGoalTimeline } from '../utils/goalTimeline'

const MIN_PER_HALF = 8

function dbGoalToPublicCard(g) {
  const owner = g.ownerId && typeof g.ownerId === 'object' ? g.ownerId : null
  const months = g.plan?.months || []
  const progress = typeof g.progress === 'number' ? g.progress : typeof g.progressPercentage === 'number' ? g.progressPercentage : 0
  const durationMonths = g.durationMonths || months.length || null
  const timeline = resolveGoalTimeline({
    durationMonths,
    progress,
    createdAt: g.createdAt,
    startDate: g.startDate || g.startedAt,
    plan: g.plan,
  })
  const authorName = owner?.fullName || owner?.nickname || 'GoalDisturber member'
  return {
    id: String(g._id || g.id),
    name: authorName,
    author: authorName,
    image: owner?.profileImage?.secureUrl || '',
    alt: `${g.title} goal`,
    badge: timeline.totalMonths ? `M${timeline.currentMonth}/${timeline.totalMonths}` : '',
    badgeTone: 'bg-light-surface/90 border-hairline text-electric-indigo-hover',
    category: g.category || 'Other',
    goalTitle: g.title,
    summary: months[0]?.goal || '',
    durationMonths,
    currentMonth: timeline.currentMonth,
    currentWeek: timeline.currentWeek,
    progress,
    visibility: g.visibility || 'public',
    tilt: '',
    featured: false,
  }
}

export default function GoalWallPage() {
  const [query, setQuery] = useState('')
  // Prefer real public goals from GET /wall/goals; the bundled sample goals
  // are only a fallback (and are labelled as such) when the API has none.
  const [goals, setGoals] = useState(sampleGoals)
  const [isSample, setIsSample] = useState(true)

  useEffect(() => {
    let cancelled = false
    api.get('/wall/goals?limit=100')
      .then((res) => {
        if (cancelled) return
        const items = Array.isArray(res?.items) ? res.items : []
        if (items.length > 0) {
          setGoals(items.map(dbGoalToPublicCard))
          setIsSample(false)
        }
      })
      .catch(() => { /* keep labelled sample fallback */ })
    return () => { cancelled = true }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return goals
    return goals.filter((goal) =>
      [goal.name, goal.author, goal.goalTitle, goal.category, goal.badge, goal.alt]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [query, goals])

  // Repeat the filtered set so each loop half is wide enough to avoid gaps.
  const half = useMemo(() => {
    if (filtered.length === 0) return []
    const repeats = Math.max(1, Math.ceil(MIN_PER_HALF / filtered.length))
    return Array.from({ length: repeats }).flatMap(() => filtered)
  }, [filtered])

  return (
    <PublicPageShell>
      <div className="flex flex-col items-center gap-8 px-5 pb-8 pt-5 lg:px-6">
        <Navbar route="goal-wall" />

        <header className="mx-auto max-w-2xl text-center">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-hairline bg-light-surface px-3 py-1 font-headline text-label-sm uppercase tracking-[0.2em] text-electric-indigo shadow-sm">
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            Goal Wall
          </span>
          <h1 className="mt-3 font-display text-display-lg-mobile leading-tight tracking-tight text-charcoal lg:text-display-lg">
            See what people are becoming
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-pretty font-body text-body-md text-light-on-surface-variant">
            A live, moving wall of goals and progress shared by the community. Search by goal,
            author, or category.{isSample ? ' Sample content for preview.' : ''}
          </p>
        </header>

        <div className="w-full max-w-[760px]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search goals or people…"
              aria-label="Search goal cards"
              className="w-full rounded-md border border-hairline bg-light-surface py-2.5 pl-9 pr-10 font-body text-body-sm text-charcoal shadow-sm outline-none transition-colors duration-[120ms] ease-out placeholder:text-slate-muted focus:border-electric-indigo"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-muted transition-colors hover:bg-soft-lavender hover:text-charcoal"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="mt-2 px-1 font-body text-label-sm text-slate-muted" aria-live="polite">
            Showing {filtered.length} {filtered.length === 1 ? 'goal' : 'goals'}
            {query ? ` for “${query.trim()}”` : ''}
          </p>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="relative w-full overflow-hidden py-4">
          <div className="marquee flex w-max">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex gap-5 pr-5" aria-hidden={copy === 1}>
                {half.map((goal, index) => (
                  <div
                    key={`${copy}-${goal.id}-${index}`}
                    className="w-[280px] shrink-0 sm:w-[300px]"
                  >
                    <GoalCard goal={goal} />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-light-surface to-transparent sm:w-20" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-light-surface to-transparent sm:w-20" />
        </div>
      ) : (
        <div className="mx-auto w-full max-w-[760px] px-5">
          <div className="rounded-lg border border-dashed border-dashed-border bg-light-surface p-10 text-center">
            <p className="font-headline text-title-md text-charcoal">No goals found</p>
            <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
              Try a different goal, name, or category.
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 border-t border-hairline bg-light-surface px-5 py-7 lg:px-6">
        <Footer />
      </div>
    </PublicPageShell>
  )
}