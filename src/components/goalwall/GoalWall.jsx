import { useEffect, useMemo, useState, useCallback } from 'react'
import { Search, X } from 'lucide-react'
import { 
  CATEGORIES, 
  SORT_OPTIONS, 
  createGoalFromUserData
} from '../../data/goals.unified'
import { curricula } from '../../data/curriculum.ai-ml'
import GoalCard from './GoalCard'
import FilterChip from './FilterChip'
import SortPills from './SortPills'
import LeaderboardCard from './LeaderboardCard'
import LiveFeedCard from './LiveFeedCard'
import ShareCtaCard from './ShareCtaCard'
import StatBadge from './StatBadge'
import logo from '../../assets/GoalDisturberLogo.png'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { isOwnGoal } from '../../utils/resolveGoalImage'
import { useUserGoals } from '../../hooks/useUserGoals'
import { resolveGoalTimeline } from '../../utils/goalTimeline'
import { api } from '../../lib/api'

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

function buildSystemGoals() {
  return curricula.map((cur) => ({
    id: cur.id,
    name: cur.title,
    summary: cur.subtitle,
    category: cur.id.startsWith('photoshop') ? 'Design' : 'Tech',
    progress: 0,
    durationMonths: cur.months?.length || null,
    currentMonth: 1,
    likes: 0,
    featured: false,
    tilt: '',
    visibility: 'public',
    badge: 'System',
    badgeTone: 'bg-soft-lavender border-electric-indigo/20 text-electric-indigo',
    image: '',
    alt: cur.title,
    goalTitle: cur.title,
    curriculumId: cur.id,
    plan: { title: cur.title, steps: (cur.months || []).slice(0, 6).map((m) => m.title) },
  }))
}

function relativeTime(ts) {
  if (!ts) return ''
  const diff = Date.now() - new Date(ts).getTime()
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return `${Math.floor(diff / 86400000)}d ago`
}

function dbGoalToWallCard(g, fallbackName = 'You') {
  const owner = g.ownerId && typeof g.ownerId === 'object' ? g.ownerId : null
  const ownerId = owner?._id || g.ownerId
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
  const authorName = owner?.fullName || owner?.nickname || fallbackName
  return {
    id: String(g._id || g.id),
    isDbGoal: true,
    name: authorName,
    author: authorName,
    ownerId: ownerId ? String(ownerId) : null,
    image: owner?.profileImage?.secureUrl || '',
    alt: `${g.title} goal`,
    badge: timeline.totalMonths ? `M${timeline.currentMonth}/${timeline.totalMonths}` : '',
    category: g.category || 'Other',
    goalTitle: g.title,
    summary: months[0]?.goal || '',
    durationMonths,
    currentMonth: timeline.currentMonth,
    currentWeek: timeline.currentWeek,
    createdAt: g.createdAt || null,
    startDate: g.startDate || g.startedAt || null,
    progress,
    // GoalCard displays likes + (liked ? 1 : 0); subtract my existing like
    // from the server count so an already-liked DB goal is not double-counted.
    likes: Math.max(0, (g.likesCount || 0) - (g.likedByMe ? 1 : 0)),
    likedByMe: !!g.likedByMe,
    visibility: g.visibility || 'public',
    curriculumId: String(g._id || g.id),
    plan: {
      title: g.title,
      steps: months.slice(0, 12).map((m, i) => {
        const label = m.weeks?.[0]?.title || (m.goal ? m.goal.slice(0, 80) : '')
        return label ? `Month ${m.number || i + 1}: ${label}` : `Month ${m.number || i + 1}`
      }),
    },
  }
}

export default function GoalWall() {
  const { user } = useAuth()
  const { goals: ownDbGoals } = useUserGoals()
  const [activeCategory, setActiveCategory] = useState('All')
  const [sortBy, setSortBy] = useState('Trending')
  const [likedIds, setLikedIds] = useState(() => new Set())
  const [visibleCount, setVisibleCount] = useState(9) // Show 9 initially (3x3 grid)
  const [createdGoals] = useState(readCreatedGoals)
  const [query, setQuery] = useState('')
  const [username, setUsername] = useState('')
  const [planTitle, setPlanTitle] = useState('')
  const [visibility, setVisibility] = useState('all')

  const [systemGoals] = useState(buildSystemGoals)
  const [wallGoals, setWallGoals] = useState([])
  const [wallStats, setWallStats] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [liveItems, setLiveItems] = useState([])
  const [wallError, setWallError] = useState(null)

  // Real community goals come from the API (GET /wall/goals). The previous
  // implementation rendered a hard-coded demo list, so real users' public
  // goals never appeared here and stats/likes were fabricated locally.
  useEffect(() => {
    let cancelled = false
    Promise.allSettled([
      api.get('/wall/goals?limit=100'),
      api.get('/wall/stats'),
      api.get('/wall/leaderboard'),
      api.get('/wall/live'),
    ]).then(([goalsRes, statsRes, boardRes, liveRes]) => {
      if (cancelled) return
      if (goalsRes.status === 'fulfilled') {
        const items = Array.isArray(goalsRes.value?.items) ? goalsRes.value.items : []
        setWallGoals(items.map((g) => dbGoalToWallCard(g, 'Goal owner')))
        setLikedIds((prev) => {
          const next = new Set(prev)
          for (const g of items) if (g.likedByMe) next.add(String(g._id))
          return next
        })
      } else {
        setWallError('Could not load community goals right now.')
      }
      if (statsRes.status === 'fulfilled') setWallStats(statsRes.value)
      if (boardRes.status === 'fulfilled') {
        const items = Array.isArray(boardRes.value?.items) ? boardRes.value.items : []
        setLeaderboard(items.map((s) => ({
          id: s.userId,
          name: s.name,
          days: s.streakDays,
          avatar: s.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(s.name)}&background=EAE8FF&color=5B4BFF&bold=true&size=128&rounded=true`,
        })))
      }
      if (liveRes.status === 'fulfilled') {
        const items = Array.isArray(liveRes.value?.items) ? liveRes.value.items : []
        setLiveItems(items.map((c) => ({
          id: c._id,
          name: c.userId?.fullName || c.userId?.nickname || 'Someone',
          text: c.note ? `shared an update: ${c.note}` : c.nextAction ? `is working on: ${c.nextAction}` : 'checked in',
          meta: [relativeTime(c.createdAt), c.goalId?.title].filter(Boolean).join(' · '),
        })))
      }
    })
    return () => { cancelled = true }
  }, [])

  const allGoals = useMemo(() => {
    const byId = new Map()
    for (const g of wallGoals) byId.set(g.id, g)
    // The signed-in user's own goals (including private ones, which the
    // public wall endpoint correctly excludes) belong on their wall too.
    for (const g of ownDbGoals) {
      const card = dbGoalToWallCard(g, 'You')
      if (!byId.has(card.id)) byId.set(card.id, card)
    }
    const list = [...byId.values()]
    const dbTitles = new Set(list.map((g) => (g.goalTitle || '').toLowerCase()))
    const extras = [
      ...createdGoals.filter((g) => !dbTitles.has((g.goalTitle || '').toLowerCase())),
      ...systemGoals,
    ]
    return [...list, ...extras]
  }, [wallGoals, ownDbGoals, createdGoals, systemGoals])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const u = username.trim().toLowerCase()
    const p = planTitle.trim().toLowerCase()
    const source = visibility === 'all' ? allGoals : allGoals.filter((g) => (g.visibility || 'public') === visibility)
    const base = activeCategory === 'All' ? source : source.filter((g) => g.category === activeCategory)
    const matched = base.filter((goal) => {
      const textMatch = q ? [goal.name, goal.author, goal.category, goal.badge, goal.alt, goal.goalTitle, `${goal.progress ?? 0}%`].join(' ').toLowerCase().includes(q) : true
      const userMatch = u ? (goal.name || '').toLowerCase().includes(u) : true
      const planMatch = p ? (goal.goalTitle || '').toLowerCase().includes(p) : true
      return textMatch && userMatch && planMatch
    })
    const sorted = [...matched]
    if (sortBy === 'Newest') sorted.reverse()
    if (sortBy === 'Most Active') sorted.sort((a, b) => b.progress - a.progress || b.likes - a.likes)
    if (sortBy === 'Trending') sorted.sort((a, b) => b.likes - a.likes)
    return sorted
  }, [allGoals, activeCategory, sortBy, query, username, planTitle, visibility])

  const visible = filtered.slice(0, visibleCount)
  const canLoadMore = visibleCount < filtered.length

  const toggleLike = useCallback(async (goal) => {
    const id = goal.id
    const wasLiked = likedIds.has(id)
    setLikedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    if (goal.isDbGoal) {
      try {
        if (wasLiked) await api.delete(`/wall/goals/${encodeURIComponent(id)}/likes`)
        else await api.post(`/wall/goals/${encodeURIComponent(id)}/likes`, {})
      } catch {
        setLikedIds((prev) => {
          const next = new Set(prev)
          if (wasLiked) next.add(id)
          else next.delete(id)
          return next
        })
      }
    }
  }, [likedIds])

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
              See what people are becoming right now — real monthly checklists, current month and week, and live completion rates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm tabular-nums">
            <StatBadge dot>{wallStats ? wallStats.activeGoals.toLocaleString() : '—'} active goals</StatBadge>
            <StatBadge tone="mint">{wallStats ? `${wallStats.weeklyCheckins.toLocaleString()} weekly check-ins` : '— weekly check-ins'}</StatBadge>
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
            <Link to="/describe" className="px-4 py-2 rounded-full bg-slate-navy hover:bg-slate-navy-hover text-light-on-secondary font-headline text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change">
              + Share your goal
            </Link>
          </div>
        </div>
        <div className="w-full">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted" aria-hidden="true" />
              <input type="text" value={query} onChange={(e) => { setQuery(e.target.value); setVisibleCount(9) }} placeholder="Search goals or people..." className="w-full rounded-md border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface py-2.5 pl-9 pr-9 font-body text-body-sm text-charcoal dark:text-dark-on-surface outline-none focus:border-electric-indigo" />
              {query && <button type="button" onClick={() => setQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-muted"><X className="h-4 w-4" /></button>}
            </div>
            <input type="text" value={username} onChange={(e) => { setUsername(e.target.value); setVisibleCount(9) }} placeholder="Filter by username" className="rounded-md border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface py-2.5 px-3 font-body text-body-sm text-charcoal dark:text-dark-on-surface outline-none focus:border-electric-indigo" />
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={planTitle} onChange={(e) => { setPlanTitle(e.target.value); setVisibleCount(9) }} placeholder="Plan title" className="rounded-md border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface py-2.5 px-3 font-body text-body-sm text-charcoal dark:text-dark-on-surface outline-none focus:border-electric-indigo" />
              <select value={visibility} onChange={(e) => { setVisibility(e.target.value); setVisibleCount(9) }} className="rounded-md border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface py-2.5 px-3 font-body text-body-sm text-charcoal dark:text-dark-on-surface outline-none focus:border-electric-indigo">
                <option value="all">All visibility</option>
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>
          <p className="mt-2 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Showing {filtered.length} goals</p>
          {wallError && <p className="mt-1 font-body text-label-sm text-red-600 dark:text-red-400">{wallError}</p>}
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
                  onToggleLike={() => toggleLike(goal)}
                  visibility={goal.visibility || 'public'}
                  ownerProfileImageUrl={user?.profileImage?.secureUrl || null}
                  isOwn={isOwnGoal(goal, user)}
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
          <LeaderboardCard streaks={leaderboard} />
          <LiveFeedCard items={liveItems} />
          <ShareCtaCard />
        </aside>
      </div>

      <footer className="w-full pt-gutter-lg border-t border-hairline dark:border-dark-outline flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-3">
          <Link to="/" className="inline-flex items-center gap-2.5" aria-label="GoalDisturber home">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-soft-lavender/60 ring-1 ring-electric-indigo/10">
              <img src={logo} alt="" aria-hidden="true" className="h-7 w-auto object-contain" />
            </span>
            <span className="font-headline text-label-lg font-semibold tracking-tight text-charcoal dark:text-dark-on-surface">
              Goal<span className="text-electric-indigo">Disturber</span>
            </span>
          </Link>
          <span className="hidden h-4 w-px bg-hairline dark:bg-dark-outline sm:block" aria-hidden="true" />
          <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">© 2026. Stay disturbed until it&apos;s done.</span>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-gutter-lg">
          <Link to="/how-it-works" className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface">How It Works</Link>
          <Link to="/goal-wall" className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface">Goal Wall</Link>
          <Link to="/" className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface">Privacy</Link>
          <Link to="/" className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface">Terms</Link>
          <Link to="/login" className="font-headline text-label-sm text-electric-indigo-hover hover:underline">Log in</Link>
        </nav>
      </footer>
    </div>
  )
}
