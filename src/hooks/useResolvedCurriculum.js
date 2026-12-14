import { useEffect, useMemo, useState } from 'react'
import api from '../lib/api'
import { curricula, curriculum as defaultCurriculum } from '../data/curriculum.ai-ml'
import { getSavedCurriculum, dbGoalToCurriculum, SAVED_CURRICULUM_ID } from '../utils/savedCurriculum'

const cache = new Map()

export function isStaticCurriculumId(id) {
  return curricula.some((c) => c.id === id)
}

/**
 * Resolves the `?curriculum=` route param to an actual curriculum object.
 *
 * - 'saved'            -> the sessionStorage-saved goal (may be null)
 * - a demo curriculum id ('ai-ml-6mo-v1', 'photoshop-3mo-v1') -> static demo
 * - '' (no param)      -> saved goal, else the default demo (legacy landing)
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
    if (!key) return getSavedCurriculum() || defaultCurriculum
    return cache.get(key) || null
  }, [key])

  const [fetchedFor, setFetchedFor] = useState(null)
  const [fetched, setFetched] = useState(null)
  const [error, setError] = useState(null)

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
  const curriculum = syncCurriculum || fetchedCurriculum
  const loading = isDbGoal && !curriculum && !error

  return { curriculum, loading, error, isDbGoal, goalId: isDbGoal ? key : null }
}
