import { useMemo, useState, useCallback } from 'react'
import { 
  GOAL_WALL_STATS, 
  CATEGORIES, 
  SORT_OPTIONS, 
  ALL_GOAL_WALL_GOALS as GOALS, 
  TOP_STREAKS, 
  LIVE_CHECKINS,
  createGoalFromUserData
} from '../../data/goals.unified'
import GoalCard from './GoalCard'
import FilterChip from './FilterChip'
import SortPills from './SortPills'
import LeaderboardCard from './LeaderboardCard'
import LiveFeedCard from './LiveFeedCard'
import ShareCtaCard from './ShareCtaCard'
import StatBadge from './StatBadge'
import logo from '../../assets/GoalDisturberLogo.png'

const STORAGE_KEY = 'goal-disturber-saved-goal'

function readCreatedGoals() {
  if (typeof window === 'undefined') return []
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    const plan = Array.isArray(parsed?.plan) ? parsed.plan : []
    if (!plan.length) return []
    // Use the unified helper to create goal from user data
    const userData = {
      goalTitle: parsed?.meta?.goalTitle || plan[0]?.title || 'My Goal',
      category: parsed?.meta?.category || 'Other',
      visibility: parsed?.meta?.visibility || 'public',
      plan,
    }
    return [createGoalFromUserData(userData)]
  } catch {
    return []
  }
}

export default function GoalWall() {
  const [activeCategory, setActiveCategory] = useState('Tech')
  const [sortBy, setSortBy] = useState('Trending')
  const [likedIds, setLikedIds] = useState(() => new Set())
  const [visibleCount, setVisibleCount] = useState(9) // Show 9 initially (3x3 grid)
  const [createdGoals] = useState(readCreatedGoals)

  const allGoals = useMemo(() => [...createdGoals, ...GOALS], [createdGoals])

  const filtered = useMemo(() => {
    const publicGoals = allGoals.filter((g) => (g.visibility || 'public') === 'public')
    const base = activeCategory === 'All' ? publicGoals : publicGoals.filter((g) => g.category === activeCategory)
    const sorted = [...base]
    if (sortBy === 'Newest') sorted.reverse()
    if (sortBy === 'Most Active') sorted.sort((a, b) => b.progress - a.progress || b.likes - a.likes)
    if (sortBy === 'Trending') sorted.sort((a, b) => b.likes - a.likes)
    return sorted
  }, [allGoals, activeCategory, sortBy])

  const visible = filtered.slice(0, visibleCount)
  const canLoadMore = visibleCount < filtered.length

  const toggleLike = useCallback((id) => {
    setLikedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const handleCategoryChange = useCallback((cat) => { 
    setActiveCategory(cat)
    setVisibleCount(9)
  }, [])

  const handleSortChange = useCallback((opt) => { 
    setSortBy(opt)
    setVisibleCount(9)
  }, [])

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section aria-label="Goal Wall filters" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Goal Wall</h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-3xl text-balance">
              See what people are becoming right now — real monthly checklists, current tasks, and live completion rates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm tabular-nums">
            <StatBadge dot>{GOAL_WALL_STATS.activeGoals.toLocaleString()} active goals</StatBadge>
            <StatBadge tone="mint">{GOAL_WALL_STATS.weeklyCheckinsPercent}% weekly check-ins</StatBadge>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div role="tablist" aria-label="Goal categories" className="flex flex-wrap items-center gap-gutter-sm">
            {CATEGORIES.map((cat) => (
              <FilterChip key={cat} label={cat} active={activeCategory === cat} onClick={() => handleCategoryChange(cat)} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <SortPills options={SORT_OPTIONS} selected={sortBy} onSelect={handleSortChange} />
            <a href="#describe" className="px-4 py-2 rounded-full bg-slate-navy hover:bg-slate-navy-hover text-light-on-secondary font-headline text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change">
              + Share your goal
            </a>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <div className="xl:col-span-9 flex flex-col gap-gutter-lg">
          {visible.length === 0 ? (
            <div className="rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-gutter-xl text-center">
              <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">No public goals in this category yet.</p>
              <p className="mt-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Be the first to share one.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {visible.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  liked={likedIds.has(goal.id)}
                  likes={goal.likes}
                  onToggleLike={() => toggleLike(goal.id)}
                  visibility={goal.visibility || 'public'}
                />
              ))}
            </div>
          )}

          {canLoadMore && (
            <div className="flex justify-center">
              <button type="button" onClick={() => setVisibleCount((n) => n + 3)} className="px-6 py-2.5 rounded-full bg-soft-lavender hover:bg-hairline text-light-on-primary-container dark:text-dark-on-primary-container font-headline text-label-lg transition-colors duration-state-change ease-state-change">
                Load more public goals
              </button>
            </div>
          )}
        </div>

        <aside aria-label="Community streaks and live check-ins" className="xl:col-span-3 flex flex-col gap-gutter-lg">
          <LeaderboardCard streaks={TOP_STREAKS} />
          <LiveFeedCard items={LIVE_CHECKINS} />
          <ShareCtaCard />
        </aside>
      </div>

      <footer className="w-full pt-gutter-lg border-t border-hairline dark:border-dark-outline flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-3">
          <a href="#top" className="inline-flex items-center gap-2.5" aria-label="GoalDisturber home">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-soft-lavender/60 ring-1 ring-electric-indigo/10">
              <img src={logo} alt="" aria-hidden="true" className="h-7 w-auto object-contain" />
            </span>
            <span className="font-headline text-label-lg font-semibold tracking-tight text-charcoal dark:text-dark-on-surface">
              Goal<span className="text-electric-indigo">Disturber</span>
            </span>
          </a>
          <span className="hidden h-4 w-px bg-hairline dark:bg-dark-outline sm:block" aria-hidden="true" />
          <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">© 2026. Stay disturbed until it&apos;s done.</span>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-gutter-lg">
          <a href="#dashboard" className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface">How It Works</a>
          <a href="#wall" className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface">Goal Wall</a>
          <a href="#privacy" className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface">Privacy</a>
          <a href="#terms" className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface">Terms</a>
          <a href="#login" className="font-headline text-label-sm text-electric-indigo-hover hover:underline">Log in</a>
        </nav>
      </footer>
    </div>
  )
}
