import { useEffect, useMemo, useState } from 'react'
import api from '../lib/api'
import { curricula, curriculum as defaultCurriculum } from '../data/curriculum.ai-ml'
import { getSavedCurriculum, dbGoalToCurriculum, SAVED_CURRICULUM_ID } from '../utils/savedCurriculum'

const cache = new Map()

// Cached curricula are per-user; drop them on logout so the next account on
// the same tab can never be served the previous user's fetched goal.
export function clearCurriculumCache() {
  cache.clear()
}

export function isStaticCurriculumId(id) {
  return curricula.some((c) => c.id === id)
}

/**
 * Resolves the `?curriculum=` route param to an actual curriculum object.
 *
 * - 'saved'            -> the sessionStorage-saved goal (may be null)
 * - a demo curriculum id ('ai-ml-6mo-v1', 'photoshop-3mo-v1') -> static demo
 * - '' (no param)      -> saved goal, else the user's first active DB goal
 *   (fetched via GET /goals?status=active&limit=1), else the default demo
 *   only once that lookup has settled with no goal. Previously this fell
 *   straight through to the demo, so landing on /curriculum in a new
 *   tab/device showed someone else's demo curriculum as "yours".
 * - anything else      -> treated as a backend goal id (this is what
 *   GoalsPage/Dashboard/Profile link to for DB goals, e.g.
 *   /curriculum?curriculum=<mongo _id>) and fetched via GET /goals/:goalId,
 *   then converted with dbGoalToCurriculum(). Previously this case fell
 *   through getCurriculumById() to `getSavedCurriculum() || defaultCurriculum`,
 *   silently showing the demo (or an unrelated saved goal) instead of the
 *   user's goal. On failure the caller gets `error` + null curriculum --
 *   never a substitute demo.
 */
export function useResolvedCurriculum(curriculumId) {
  const key = curriculumId || ''
  const isDbGoal = !!key && key !== SAVED_CURRICULUM_ID && !isStaticCurriculumId(key)

  const syncCurriculum = useMemo(() => {
    if (key === SAVED_CURRICULUM_ID) return getSavedCurriculum()
    const demo = curricula.find((c) => c.id === key)
    if (demo) return demo
    if (!key) return getSavedCurriculum()
    return cache.get(key) || null
  }, [key])

  const [fetchedFor, setFetchedFor] = useState(null)
  const [fetched, setFetched] = useState(null)
  const [error, setError] = useState(null)
  const [firstGoal, setFirstGoal] = useState(() => cache.get('__first__') || null)
  const [firstSettled, setFirstSettled] = useState(() => cache.has('__first__'))

  // No ?curriculum= and no session-saved goal: resolve to the user's first
  // active DB goal rather than the static demo curriculum.
  useEffect(() => {
    if (key || getSavedCurriculum() || firstSettled) return undefined
    let alive = true
    ;(async () => {
      try {
        const res = await api.get('/goals?status=active&limit=1')
        const items = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : []
        const cur = items[0] ? dbGoalToCurriculum(items[0]) : null
        if (cur) {
          cache.set('__first__', cur)
          cache.set(cur.goalId, cur)
          if (alive) setFirstGoal(cur)
        }
      } catch { /* no usable token/session: demo fallback once settled */ } finally {
        if (alive) setFirstSettled(true)
      }
    })()
    return () => { alive = false }
  }, [key, firstSettled])

  useEffect(() => {
    if (!isDbGoal || cache.has(key)) return
    let alive = true
    ;(async () => {
      try {
        const res = await api.get(`/goals/${encodeURIComponent(key)}`)
        const goal = res?.goal || res
        const cur = dbGoalToCurriculum(goal)
        if (!cur) throw new Error('This goal has no plan to display yet.')
        cache.set(key, cur)
        if (alive) { setFetched(cur); setFetchedFor(key); setError(null) }
      } catch (e) {
        if (alive) { setFetched(null); setFetchedFor(key); setError(e?.message || 'Failed to load this goal.') }
      }
    })()
    return () => { alive = false }
  }, [key, isDbGoal])

  const fetchedCurriculum = fetchedFor === key ? fetched : cache.get(key) || null
  const curriculum = syncCurriculum || fetchedCurriculum || firstGoal || (firstSettled ? defaultCurriculum : null)
  const loading = (isDbGoal && !curriculum && !error) || (!key && !syncCurriculum && !firstSettled)

  return { curriculum, loading, error, isDbGoal, goalId: isDbGoal ? key : (firstGoal?.goalId || null) }
}
