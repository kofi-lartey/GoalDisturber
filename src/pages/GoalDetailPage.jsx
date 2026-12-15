import { useEffect, useMemo, useState, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Heart, MessageCircle, Share2, Copy, Lock, Globe,
  Flame, Target, Hammer, CheckCircle2, Link2, Plus, Trash2,
  ChevronDown, BookOpen, ListChecks, Sparkles, Users, Check,
} from 'lucide-react'
import { Sidebar, TopNav } from '../components/dashboard'
import { Link, useSearchParams } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { curricula } from '../data/curriculum.ai-ml'
import { ALL_GOAL_WALL_GOALS as GOALS, createGoalFromUserData } from '../data/goals.unified'
import { useCurriculumProgress } from '../hooks/useCurriculumProgress'
import { useResolvedCurriculum } from '../hooks/useResolvedCurriculum'
import { flattenIncomplete } from '../utils/goalInsights'
import { ProgressBar, ProgressRing } from '../components/curriculum/Progress'
import { SmartLink } from '../components/curriculum/SmartLink'
import { TypeBadge } from '../components/curriculum/TypeBadge'
import { isOwnGoal } from '../utils/resolveGoalImage'
import { api } from '../lib/api'

const STORAGE_PREFIX = 'goal-disturber-goal-detail-'

function loadState(id) { try { const raw = localStorage.getItem(STORAGE_PREFIX + id); return raw ? JSON.parse(raw) : null } catch { return null } }
function saveState(id, v) { try { localStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(v)) } catch {} }

function readSavedGoal(user) {
  try {
    const raw = sessionStorage.getItem('goal-disturber-saved-goal')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.plan?.length) return null
    const meta = parsed.meta || {}
    const g = createGoalFromUserData({ goalTitle: meta.goalTitle || parsed.plan[0]?.title || 'My Goal', category: meta.category || 'General', visibility: meta.visibility || 'private', plan: parsed.plan })
    return { ...g, id: 'saved-goal', ownerId: user?.id || user?.email || 'me', ownerName: user?.name || g.name || 'You', curriculumId: meta.curriculumId || null }
  } catch { return null }
}

function buildCurriculumGoals() {
  return curricula.map((cur) => ({ id: cur.id, title: cur.title, summary: cur.subtitle, category: cur.id.startsWith('photoshop') ? 'Design' : 'AI / ML', visibility: 'public', ownerId: 'system', ownerName: cur.title, curriculumId: cur.id, engagement: { likes: 12, comments: 4, shares: 2 }, resources: [], activity: [] }))
}

function normalizeGoal(g, curriculum, progress) {
  const pct = progress ? progress.pct : (g.progress?.pct ?? 0)
  const done = progress ? progress.done : (g.progress?.done ?? 0)
  const total = progress ? progress.total : (g.progress?.total ?? 0)
  const monthsDone = progress ? progress.monthsDone : (g.progress?.monthsDone ?? 0)
  const monthsTotal = progress ? progress.monthsTotal : (g.progress?.monthsTotal ?? (curriculum?.months?.length || 0))
  const streakCurrent = g._isDbGoal ? 0 : Math.min(60, Math.max(1, Math.round(pct / 4) + monthsDone * 2))
  return { id: g.id, _isDbGoal: !!g._isDbGoal, likedByMe: !!g.likedByMe, createdAt: g.createdAt || null, title: g.goalTitle || g.title || g.name || 'Untitled goal', summary: g.summary || g.task || 'A learning goal on GoalDisturber.', category: g.categoryLabel || g.category || 'General', visibility: g.visibility || 'public', ownerId: g.ownerId || null, ownerName: g.ownerName || g.name || 'Goal owner', avatarInitials: (g.ownerName || g.name || 'G').split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase(), progress: { pct, done, total, monthsDone, monthsTotal }, streak: { current: streakCurrent, longest: g._isDbGoal ? 0 : streakCurrent + 5, lastActive: 'Today' }, engagement: g.engagement || { likes: g.likes ?? 0, comments: 0, shares: 0 }, resources: g.resources || [], activity: g.activity || [], curriculumId: g.curriculumId || null, curriculum }
}

function relativeTime(ts) { if (!ts) return 'Recently'; const diff = Date.now() - ts; const m = Math.floor(diff / 60000); if (m < 1) return 'Just now'; if (m < 60) return m + 'm ago'; const h = Math.floor(m / 60); if (h < 24) return h + 'h ago'; return Math.floor(h / 24) + 'd ago' }
function initialsOf(name) { return (name || 'Y').split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() }
function mapDbComment(c) {
  const userObj = c.userId && typeof c.userId === 'object' ? c.userId : null
  const userName = userObj?.fullName || userObj?.nickname || 'Someone'
  return {
    id: String(c._id || c.id),
    type: 'comment',
    userId: String(userObj?._id || c.userId || ''),
    userName,
    avatar: initialsOf(userName),
    timestamp: c.createdAt ? Date.parse(c.createdAt) : Date.now(),
    body: c.body || '',
    parentId: c.parentId ? String(c.parentId) : null,
    replies: [],
  }
}
function nestComments(comments) {
  const byId = new Map(comments.map((c) => [c.id, c]))
  const top = []
  for (const c of comments) {
    if (c.parentId && byId.has(c.parentId)) byId.get(c.parentId).replies.push(c)
    else top.push(c)
  }
  return top
}
const typeMeta = { task_completed: { label: 'Completed task', tone: 'bg-mint-fill text-mint-text' }, quiz_passed: { label: 'Passed quiz', tone: 'bg-amber-100 text-amber-700' }, climax_shipped: { label: 'Shipped climax', tone: 'bg-fuchsia-50 text-fuchsia-700' }, comment: { label: 'Comment', tone: 'bg-soft-lavender text-electric-indigo' } }

export default function GoalDetailPage({ goalId: goalIdProp, curriculumId: curriculumIdProp }) {
  const [searchParams] = useSearchParams()
  const goalId = goalIdProp || searchParams.get('id') || ''
  const curriculumId = curriculumIdProp || searchParams.get('curriculum') || ''
  const { isDark } = useTheme()
  const { user: authUser } = useAuth()
  const savedGoal = useMemo(() => readSavedGoal(authUser), [authUser])
  const curriculumGoals = useMemo(() => buildCurriculumGoals(), [])
  const allGoals = useMemo(() => { const list = [...GOALS, ...curriculumGoals]; if (savedGoal) list.unshift(savedGoal); return list }, [savedGoal])

  // Real backend goals (24-hex ObjectIds from the wall/API) are not in the
  // static demo lists. Fetch them instead of silently falling back to
  // allGoals[0], which previously displayed the wrong goal for DB ids.
  const isDbId = /^[a-f\d]{24}$/i.test(goalId)
  const [dbGoal, setDbGoal] = useState(null)
  const [dbGoalLoading, setDbGoalLoading] = useState(isDbId)
  useEffect(() => {
    if (!isDbId) return undefined
    let cancelled = false
    setDbGoalLoading(true)
    ;(async () => {
      try {
        const res = await api.get(`/wall/goals/${encodeURIComponent(goalId)}`)
        const g = res?.goal || res
        if (!cancelled && g && (g._id || g.id)) { setDbGoal(g); return }
        throw new Error('not found on wall')
      } catch {
        try {
          const res = await api.get(`/goals/${encodeURIComponent(goalId)}`)
          const g = res?.goal || res
          if (!cancelled && g && (g._id || g.id)) setDbGoal(g)
        } catch { /* settled below as not found */ }
      } finally {
        if (!cancelled) setDbGoalLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [goalId, isDbId])

  const rawGoal = useMemo(() => {
    if (isDbId) {
      if (!dbGoal) return null
      const owner = dbGoal.ownerId && typeof dbGoal.ownerId === 'object' ? dbGoal.ownerId : null
      return {
        id: String(dbGoal._id || dbGoal.id),
        _isDbGoal: true,
        goalTitle: dbGoal.title,
        title: dbGoal.title,
        summary: dbGoal.plan?.months?.[0]?.goal || '',
        category: dbGoal.category || 'General',
        visibility: dbGoal.visibility || 'public',
        ownerId: owner?._id || dbGoal.ownerId,
        ownerName: owner?.fullName || owner?.nickname || 'Goal owner',
        curriculumId: String(dbGoal._id || dbGoal.id),
        engagement: { likes: dbGoal.likesCount || 0, comments: 0, shares: 0 },
        likedByMe: !!dbGoal.likedByMe,
        resources: [],
        activity: [],
        createdAt: dbGoal.createdAt || null,
      }
    }
    const found = allGoals.find((g) => String(g.id) === String(goalId))
    if (found) return found
    // No id at all: legacy landing behaviour. An explicit unknown id must
    // never silently show a different (demo) goal.
    return goalId ? null : (savedGoal || allGoals[0] || null)
  }, [isDbId, dbGoal, allGoals, goalId, savedGoal])
  const resolvedCurriculumId = curriculumId || rawGoal?.curriculumId || null
  const { curriculum: fetchedCurriculum, goalId: resolvedGoalId } = useResolvedCurriculum(resolvedCurriculumId || '')
  const curriculum = resolvedCurriculumId ? fetchedCurriculum : null
  const progressHook = useCurriculumProgress(curriculum || undefined, curriculum?.isDbGoal ? (curriculum.goalId || resolvedGoalId || null) : null)
  const monthProgress = progressHook.monthProgress
  const curriculumProgress = progressHook.curriculumProgress
  const isDone = progressHook.isDone
  const progress = useMemo(() => (curriculum ? curriculumProgress(curriculum) : (rawGoal?.progress || null)), [curriculum, curriculumProgress, rawGoal])
  const goal = useMemo(() => (rawGoal ? normalizeGoal(rawGoal, curriculum, progress) : null), [rawGoal, curriculum, progress])

  const [state, setState] = useState(() => ({ liked: false, likes: goal?.engagement?.likes ?? 0, comments: [], resources: goal?.resources || [] }))
  useEffect(() => {
    if (!goal) return undefined
    if (goal._isDbGoal) {
      // Likes/comments/resources for real goals live on the backend; the
      // localStorage copy below only ever applied to demo/system goals and
      // made activity vanish on a new device.
      let cancelled = false
      ;(async () => {
        try {
          const [cRes, rRes] = await Promise.all([
            api.get(`/wall/goals/${encodeURIComponent(goal.id)}/comments?limit=100`),
            api.get(`/wall/goals/${encodeURIComponent(goal.id)}/resources`),
          ])
          if (cancelled) return
          const comments = nestComments((Array.isArray(cRes?.items) ? cRes.items : []).map(mapDbComment))
          const resources = (Array.isArray(rRes?.items) ? rRes.items : []).map((r) => ({ id: String(r._id), title: r.title, url: r.url }))
          setState({ liked: !!goal.likedByMe, likes: goal.engagement.likes, comments, resources })
        } catch {
          if (!cancelled) setState({ liked: !!goal.likedByMe, likes: goal.engagement.likes, comments: [], resources: [] })
        }
      })()
      return () => { cancelled = true }
    }
    const s = loadState(goal.id)
    if (s) setState(s); else setState({ liked: false, likes: goal.engagement.likes, comments: [], resources: goal.resources })
    return undefined
  }, [goal?.id])
  useEffect(() => { if (goal && !goal._isDbGoal) saveState(goal.id, state) }, [state, goal?.id])

  const seededActivity = useMemo(() => {
    if (!goal) return []
    const items = []
    if (curriculum) {
      const doneList = []
      for (const m of curriculum.months) {
        for (const w of (m.weeks || [])) for (const it of (w.resources || [])) if (isDone(it.id)) doneList.push({ item: it, month: m })
        if (m.quizzes?.[0] && isDone(m.quizzes[0].id)) doneList.push({ item: m.quizzes[0], month: m, kind: 'quiz' })
        if (m.climaxTask && isDone(m.climaxTask.id)) doneList.push({ item: m.climaxTask, month: m, kind: 'climax' })
      }
      const baseTs = goal.createdAt ? (Date.parse(goal.createdAt) || Date.now()) : Date.now() - 86400000
      doneList.forEach((d, i) => {
        const isQuiz = d.kind === 'quiz'; const isClimax = d.kind === 'climax'
        items.push({ id: 'act-' + d.item.id, type: isClimax ? 'climax_shipped' : isQuiz ? 'quiz_passed' : 'task_completed', userId: goal.ownerId, userName: goal.ownerName, avatar: goal.avatarInitials, timestamp: Math.min(Date.now(), baseTs + (i + 1) * 3600000), body: isClimax ? 'Shipped the monthly climax: ' + d.item.title : isQuiz ? 'Passed: ' + d.item.title : d.item.title, taskRef: { monthId: d.month.id, monthNumber: d.month.number, monthTitle: d.month.title, curriculumId: curriculum.id } })
      })
    }
    if (items.length === 0) items.push({ id: 'act-welcome', type: 'comment', userId: goal.ownerId, userName: goal.ownerName, avatar: goal.avatarInitials, timestamp: goal.createdAt ? (Date.parse(goal.createdAt) || Date.now()) : Date.now() - 86400000, body: 'Started the journey: ' + goal.title })
    for (const c of (state.comments || [])) items.push(c)
    return items
  }, [goal, curriculum, isDone, state.comments])

  const [visibleCount, setVisibleCount] = useState(6)
  const visibleActivity = seededActivity.slice(0, visibleCount)
  const [composer, setComposer] = useState('')
  const [replyingTo, setReplyingTo] = useState(null)
  const [replyText, setReplyText] = useState('')

  const addComment = useCallback((body, parentId = null) => {
    if (!body.trim()) return
    const user = authUser
    const c = { id: 'c-' + Date.now(), type: 'comment', userId: user?.id || user?.email || 'guest', userName: user?.name || user?.fullName || 'You', avatar: initialsOf(user?.name || user?.fullName || 'You'), timestamp: Date.now(), body: body.trim(), parentId, replies: [] }
    if (!parentId) setState((prev) => ({ ...prev, comments: [c, ...prev.comments] }))
    else setState((prev) => ({ ...prev, comments: prev.comments.map((x) => (x.id === parentId ? { ...x, replies: [c, ...(x.replies || [])] } : x)) }))
    if (goal?._isDbGoal) {
      const tempId = c.id
      api.post(`/wall/goals/${encodeURIComponent(goal.id)}/comments`, { body: body.trim(), parentId: parentId || undefined })
        .then((res) => {
          const dc = res?.comment
          if (!dc) return
          const mapped = mapDbComment(dc)
          setState((prev) => {
            const swap = (list) => list.map((x) => {
              if (x.id === tempId) return mapped
              return x.replies?.length ? { ...x, replies: swap(x.replies) } : x
            })
            return { ...prev, comments: swap(prev.comments) }
          })
        })
        .catch(() => {
          setState((prev) => {
            const drop = (list) => list.filter((x) => x.id !== tempId).map((x) => (x.replies?.length ? { ...x, replies: drop(x.replies) } : x))
            return { ...prev, comments: drop(prev.comments) }
          })
        })
    }
    setComposer(''); setReplyText(''); setReplyingTo(null)
  }, [authUser, goal])

  const handleLike = () => {
    const wasLiked = state.liked
    setState((prev) => { const liked = !prev.liked; return { ...prev, liked, likes: Math.max(0, prev.likes + (liked ? 1 : -1)) } })
    if (goal?._isDbGoal) {
      const req = wasLiked
        ? api.delete(`/wall/goals/${encodeURIComponent(goal.id)}/likes`)
        : api.post(`/wall/goals/${encodeURIComponent(goal.id)}/likes`, {})
      req.catch(() => setState((prev) => ({ ...prev, liked: wasLiked, likes: Math.max(0, prev.likes + (wasLiked ? 1 : -1)) })))
    }
  }
  const handleShare = async () => { const link = window.location.origin + window.location.pathname + '?id=' + encodeURIComponent(goal.id) + (goal.curriculumId ? '&curriculum=' + encodeURIComponent(goal.curriculumId) : ''); try { await navigator.clipboard.writeText(link) } catch {} }
  const handleCopyPlan = async () => { try { await navigator.clipboard.writeText(goal.title + '\n' + goal.summary + '\nProgress: ' + goal.progress.pct + '%') } catch {} }
  const handleAddResource = async () => {
    const url = window.prompt('Resource URL'); if (!url) return; const title = window.prompt('Resource title') || url
    if (goal?._isDbGoal) {
      try {
        const res = await api.post(`/wall/goals/${encodeURIComponent(goal.id)}/resources`, { title, url })
        const r = res?.resource
        if (r) setState((prev) => ({ ...prev, resources: [...prev.resources, { id: String(r._id), title: r.title, url: r.url }] }))
      } catch { /* keep local list unchanged on failure */ }
      return
    }
    setState((prev) => ({ ...prev, resources: [...prev.resources, { id: 'r-' + Date.now(), title, url }] }))
  }
  const handleRemoveResource = async (rid) => {
    if (goal?._isDbGoal) {
      try { await api.delete(`/wall/goals/${encodeURIComponent(goal.id)}/resources/${encodeURIComponent(rid)}`) } catch { return }
    }
    setState((prev) => ({ ...prev, resources: prev.resources.filter((r) => r.id !== rid) }))
  }

  const isOwner = !!(authUser && (authUser.id === goal?.ownerId || authUser.email === goal?.ownerId))
  const isPublic = goal?.visibility === 'public'
  const taskBreakdown = useMemo(() => { if (!curriculum) return []; return curriculum.months.map((m) => ({ month: m, mp: monthProgress(m), weeks: (m.weeks || []).map((w) => ({ week: w, items: (w.resources || []).map((r) => ({ ...r, done: isDone(r.id) })) })) })) }, [curriculum, monthProgress, isDone])
  const completedItems = useMemo(() => {
    if (!curriculum) return []
    const list = []
    for (const m of curriculum.months) {
      for (const w of (m.weeks || [])) {
        for (const it of (w.resources || [])) {
          if (isDone(it.id)) list.push({ id: it.id, title: it.title, type: it.type, month: m.number, monthTitle: m.title })
        }
      }
      for (const q of (m.quizzes || [])) {
        if (isDone(q.id)) list.push({ id: q.id, title: q.title, type: 'quiz', month: m.number, monthTitle: m.title })
      }
      if (m.climaxTask && isDone(m.climaxTask.id)) list.push({ id: m.climaxTask.id, title: m.climaxTask.title, type: 'climax', month: m.number, monthTitle: m.title })
    }
    return list
  }, [curriculum, isDone])

  const contributors = useMemo(() => { const map = new Map(); map.set(goal?.ownerId || 'owner', { name: goal?.ownerName || 'Owner', avatar: goal?.avatarInitials || 'O', count: goal?.progress?.done || 0 }); for (const c of state.comments || []) { if (!map.has(c.userId)) map.set(c.userId, { name: c.userName, avatar: c.avatar, count: 0 }); map.get(c.userId).count += 1 } return Array.from(map.values()).slice(0, 6) }, [goal, state.comments])

  if (isDbId && dbGoalLoading && !goal) return <div className={'min-h-screen w-full flex items-center justify-center ' + (isDark ? 'dark' : '')}><p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading goal…</p></div>
  if (!goal) return <div className={'min-h-screen w-full flex items-center justify-center ' + (isDark ? 'dark' : '')}><h1 className="font-headline text-2xl text-charcoal dark:text-dark-on-surface">Goal not found</h1></div>
  if (!isPublic && !isOwner) return <div className={'min-h-screen w-full flex items-center justify-center ' + (isDark ? 'dark' : '')}><div className="text-center max-w-md px-4"><h1 className="font-headline text-2xl text-charcoal dark:text-dark-on-surface">This goal is private</h1><Link to="/wall" className="mt-5 inline-flex items-center gap-2 rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-sm text-white">Back to Goal Wall</Link></div></div>

  const isAuthed = !!authUser
  const profileImageUrl = authUser?.profileImage?.secureUrl || null
  const ownGoal = isOwner || isOwnGoal(goal, authUser)
  const ownerAvatarUrl = ownGoal ? profileImageUrl : null
  const userLabel = authUser?.fullName || authUser?.name || authUser?.nickname || 'You'
  const resources = state.resources || []
  const topLevelComments = (state.comments || []).filter((c) => !c.parentId)

  return (
    <div className={'min-h-screen w-full flex flex-col lg:flex-row bg-shell-surface dark:bg-dark-surface-variant text-charcoal dark:text-dark-on-surface font-body antialiased ' + (isDark ? 'dark' : '')} style={{ colorScheme: isDark ? 'dark' : 'light' }}>
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-y-auto">
        <div className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-5 flex flex-col gap-4">
          <TopNav />
          <Link to="/wall" className="inline-flex items-center gap-2 text-label-sm font-headline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-electric-indigo"><ArrowLeft className="h-4 w-4" /> Back to Goal Wall</Link>

          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-6 shadow-[var(--shadow-card)]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex items-start gap-4 min-w-0">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary font-headline text-title-md">
                  {ownerAvatarUrl ? <img src={ownerAvatarUrl} alt={goal.ownerName} className="h-full w-full object-cover" /> : goal.avatarInitials}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-label-xs font-headline uppercase tracking-wider text-electric-indigo">{goal.category}</span>
                    <span className={'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-headline ' + (isPublic ? 'bg-mint-fill text-mint-text' : 'bg-shell-surface dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant border border-hairline dark:border-dark-outline')}>{isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />} {isPublic ? 'Public' : 'Private'}</span>
                  </div>
                  <h1 className="mt-1 font-headline text-2xl sm:text-3xl font-semibold text-charcoal dark:text-dark-on-surface">{goal.title}</h1>
                  <p className="mt-1 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-3xl">{goal.summary}</p>
                  <p className="mt-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">by <span className="font-medium text-charcoal dark:text-dark-on-surface">{goal.ownerName}</span></p>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <ProgressRing value={goal.progress.pct} size={64} stroke={6} />
                <div>
                  <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{goal.progress.pct}% complete</p>
                  <p className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{goal.progress.done}/{goal.progress.total} items</p>
                  <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-500/10 px-2.5 py-1 text-[11px] font-headline text-amber-700 dark:text-amber-300"><Flame className="h-3.5 w-3.5" /> {goal.streak.current}-day streak</div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline dark:border-dark-outline pt-4">
              <button type="button" onClick={handleLike} disabled={!isAuthed} className={'inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-headline text-label-sm transition ' + (state.liked ? 'bg-blush-fill text-blush-text' : 'border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-charcoal dark:text-dark-on-surface')}><Heart className={'h-4 w-4 ' + (state.liked ? 'fill-current' : '')} /> {state.likes}</button>
              <button type="button" onClick={() => document.getElementById('activity-composer')?.focus()} className="inline-flex items-center gap-1.5 rounded-full border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 font-headline text-label-sm text-charcoal dark:text-dark-on-surface"><MessageCircle className="h-4 w-4" /> {topLevelComments.length}</button>
              <button type="button" onClick={handleShare} className="inline-flex items-center gap-1.5 rounded-full border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 font-headline text-label-sm text-charcoal dark:text-dark-on-surface"><Share2 className="h-4 w-4" /> Share</button>
              <button type="button" onClick={handleCopyPlan} className="inline-flex items-center gap-1.5 rounded-full border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 font-headline text-label-sm text-charcoal dark:text-dark-on-surface"><Copy className="h-4 w-4" /> Copy plan</button>
            </div>
            {!isAuthed && <p className="mt-2 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Log in to like or comment.</p>}
          </motion.section>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 items-start">
            <main className="xl:col-span-8 flex flex-col gap-4 min-w-0">
              <section className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-5 shadow-[var(--shadow-card)]">
                <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface mb-3">Progress tracking</h2>
                <ProgressBar value={goal.progress.pct} size="lg" />
                <p className="mt-2 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{goal.progress.done}/{goal.progress.total} items · {goal.progress.pct}%</p>

                <div className="mt-4">
                  <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface mb-2">Completed tasks & quizzes</p>
                  {completedItems.length === 0 ? (
                    <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No completed items yet.</p>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-[280px] overflow-y-auto pr-1">
                      {completedItems.map((it) => (
                        <div key={it.id} className="flex items-center gap-2 rounded-lg border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant px-3 py-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint-fill text-mint-text"><CheckCircle2 className="h-3.5 w-3.5" /></span>
                          <TypeBadge type={it.type} />
                          <div className="min-w-0 flex-1">
                            <p className="text-label-sm text-charcoal dark:text-dark-on-surface truncate">{it.title}</p>
                            <p className="text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Month {it.month}: {it.monthTitle}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {curriculum && (
                  <div className="mt-4 space-y-2">
                    <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Monthly progress</p>
                    {curriculum.months.map((m) => { const mp = monthProgress(m); return (
                      <Link key={m.id} to={'/curriculum-month?month=' + m.id + '&curriculum=' + encodeURIComponent(curriculum.id)} className="flex items-center gap-3 rounded-xl border border-hairline dark:border-dark-outline p-2.5 hover:border-electric-indigo/40 transition">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary font-headline text-[11px]">{m.number}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2"><p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface truncate">{m.title}</p><span className="text-[11px] font-headline text-electric-indigo tabular-nums">{mp.pct}%</span></div>
                          <ProgressBar value={mp.pct} size="sm" className="mt-1" />
                        </div>
                      </Link>
                    )})}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-5 shadow-[var(--shadow-card)]">
                <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface mb-3">Activity feed</h2>
                <div className="flex gap-3 mb-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary font-headline text-[11px]">
                    {profileImageUrl ? <img src={profileImageUrl} alt={userLabel} className="h-full w-full object-cover" /> : (authUser?.name || 'Y').split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()}
                  </span>
                  <div className="flex-1">
                    <textarea id="activity-composer" value={composer} onChange={(e) => setComposer(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addComment(composer) } }} placeholder={isAuthed ? 'Share an update...' : 'Log in to comment'} disabled={!isAuthed} rows={2} className="w-full resize-none rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3 font-body text-body-sm text-charcoal dark:text-dark-on-surface outline-none focus:border-electric-indigo disabled:opacity-60" />
                    <div className="mt-2 flex justify-end"><button type="button" onClick={() => addComment(composer)} disabled={!isAuthed || !composer.trim()} className="inline-flex items-center gap-1.5 rounded-full bg-electric-indigo px-4 py-2 font-headline text-label-sm text-white hover:bg-electric-indigo-hover disabled:opacity-50">Post</button></div>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  {visibleActivity.map((ev) => (
                    <div key={ev.id} className="flex gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary font-headline text-[11px]">
                        {ownGoal && profileImageUrl && (ev.userId === goal.ownerId || ev.userName === goal.ownerName) ? <img src={profileImageUrl} alt={ev.userName} className="h-full w-full object-cover" /> : ev.avatar}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{ev.userName}</span>
                            <span className={'rounded-full px-2 py-0.5 text-[10px] font-headline ' + ((typeMeta[ev.type] || typeMeta.comment).tone)}>{(typeMeta[ev.type] || typeMeta.comment).label}</span>
                            <span className="text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{relativeTime(ev.timestamp)}</span>
                          </div>
                          {ev.body && <p className="mt-1.5 text-body-sm text-charcoal dark:text-dark-on-surface">{ev.body}</p>}
                          {ev.taskRef && <Link to={'/curriculum-month?month=' + ev.taskRef.monthId + '&curriculum=' + encodeURIComponent(ev.taskRef.curriculumId)} className="mt-2 inline-flex items-center gap-1 text-[11px] font-headline text-electric-indigo hover:underline"><Link2 className="h-3 w-3" /> Month {ev.taskRef.monthNumber}: {ev.taskRef.monthTitle}</Link>}
                          <div className="mt-2 flex items-center gap-3">
                            <button type="button" onClick={() => setReplyingTo(ev.id)} className="text-[11px] font-headline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-electric-indigo">Reply</button>
                          </div>
                        </div>
                        {replyingTo === ev.id && (
                          <div className="mt-2 flex gap-2">
                            <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addComment(replyText, ev.id) } }} rows={2} placeholder="Write a reply..." className="flex-1 resize-none rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-2 text-body-sm outline-none focus:border-electric-indigo" />
                            <button type="button" onClick={() => addComment(replyText, ev.id)} className="self-end rounded-full bg-electric-indigo px-3 py-2 font-headline text-label-xs text-white hover:bg-electric-indigo-hover">Reply</button>
                          </div>
                        )}
                        {(ev.replies || []).map((r) => (
                          <div key={r.id} className="mt-2 ml-6 flex gap-2">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary font-headline text-[10px]">
                              {profileImageUrl && (r.userId === authUser?.id || r.userId === authUser?.email) ? <img src={profileImageUrl} alt={r.userName} className="h-full w-full object-cover" /> : r.avatar}
                            </span>
                            <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-2.5 flex-1">
                              <div className="flex flex-wrap items-center gap-2"><span className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{r.userName}</span><span className="text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{relativeTime(r.timestamp)}</span></div>
                              <p className="mt-1 text-body-sm text-charcoal dark:text-dark-on-surface">{r.body}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  {seededActivity.length > visibleCount && <button type="button" onClick={() => setVisibleCount((n) => n + 5)} className="self-center rounded-full border border-hairline dark:border-dark-outline px-4 py-2 font-headline text-label-sm text-electric-indigo hover:border-electric-indigo">Load more</button>}
                  {seededActivity.length === 0 && <p className="text-center text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No activity yet.</p>}
                </div>
              </section>

              <section className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">Resources</h2>
                  {isOwner && <button type="button" onClick={handleAddResource} className="inline-flex items-center gap-1.5 rounded-full bg-electric-indigo px-3 py-1.5 font-headline text-label-sm text-white hover:bg-electric-indigo-hover"><Plus className="h-3.5 w-3.5" /> Add</button>}
                </div>
                {resources.length === 0 ? <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No resources yet.</p> : (
                  <div className="flex flex-col gap-3">{resources.map((r) => (
                    <div key={r.id} className="relative"><SmartLink url={r.url} title={r.title} source="External resource" kind="article" mode="preview" compact />
                      {isOwner && <button type="button" onClick={() => handleRemoveResource(r.id)} className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-md bg-light-surface/90 dark:bg-dark-surface/90 text-light-on-surface-variant hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>}
                    </div>
                  ))}</div>
                )}
              </section>
            </main>

            <aside className="xl:col-span-4 flex flex-col gap-4 min-w-0">
              <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 sm:p-5">
                <div className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-white"><Flame className="h-5 w-5" /></span><div><p className="font-headline text-label-xs uppercase tracking-wider text-amber-700 dark:text-amber-300">Streak</p><p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{goal.streak.current} days</p></div></div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-label-xs">
                  <div className="rounded-lg bg-white/70 dark:bg-dark-surface/60 px-3 py-2"><p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Longest</p><p className="font-headline text-charcoal dark:text-dark-on-surface">{goal.streak.longest} days</p></div>
                  <div className="rounded-lg bg-white/70 dark:bg-dark-surface/60 px-3 py-2"><p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Last active</p><p className="font-headline text-charcoal dark:text-dark-on-surface">{goal.streak.lastActive}</p></div>
                </div>
              </div>

              <div className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-2 mb-3"><ListChecks className="h-4 w-4 text-electric-indigo" /><h3 className="font-headline text-title-sm text-charcoal dark:text-dark-on-surface">Task breakdown</h3></div>
                {curriculum ? (
                  <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1">
                    {taskBreakdown.map(({ month, mp, weeks }) => (
                      <div key={month.id} className="rounded-xl border border-hairline dark:border-dark-outline p-2.5">
                        <div className="flex items-center justify-between gap-2"><p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface truncate">M{month.number}: {month.title}</p><span className="text-[10px] font-headline text-electric-indigo tabular-nums">{mp.pct}%</span></div>
                        <div className="mt-1.5 space-y-1">
                          {weeks.map((w) => (
                            <details key={w.week.id} className="group">
                              <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-[11px] font-headline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-electric-indigo"><span>Week {w.week.number}: {w.week.title}</span><ChevronDown className="h-3 w-3 transition group-open:rotate-180" /></summary>
                              <div className="mt-1.5 space-y-1 pl-2">
                                {w.items.map((it) => (
                                  <div key={it.id} className="flex items-center gap-2">
                                    <span className={'h-3.5 w-3.5 rounded border flex items-center justify-center ' + (it.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-hairline dark:border-dark-outline')}>{it.done && <Check className="h-2.5 w-2.5" />}</span>
                                    <TypeBadge type={it.type} />
                                    <span className={'text-[11px] truncate ' + (it.done ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant' : 'text-charcoal dark:text-dark-on-surface')}>{it.title}</span>
                                  </div>
                                ))}
                              </div>
                            </details>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No curriculum linked.</p>}
              </div>

              <div className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-2 mb-3"><Users className="h-4 w-4 text-electric-indigo" /><h3 className="font-headline text-title-sm text-charcoal dark:text-dark-on-surface">Contributors</h3></div>
                <div className="flex flex-wrap gap-2">
                  {contributors.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 rounded-full border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant px-2.5 py-1.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary font-headline text-[11px]">{c.avatar}</span>
                      <div className="min-w-0"><p className="font-headline text-[11px] text-charcoal dark:text-dark-on-surface truncate max-w-[90px]">{c.name}</p><p className="text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{c.count} actions</p></div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-electric-indigo/20 bg-electric-indigo/[0.04] p-4 sm:p-5">
                <Sparkles className="h-5 w-5 text-electric-indigo" />
                <h3 className="mt-2 font-headline text-title-sm text-charcoal dark:text-dark-on-surface">Share this goal</h3>
                <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Copy the link and invite others to follow along.</p>
                <button type="button" onClick={handleShare} className="mt-3 inline-flex items-center gap-2 rounded-full bg-electric-indigo px-4 py-2 font-headline text-label-sm text-white hover:bg-electric-indigo-hover"><Share2 className="h-4 w-4" /> Copy link</button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}