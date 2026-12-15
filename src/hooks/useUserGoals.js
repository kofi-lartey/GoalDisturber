import { useEffect, useMemo, useState, useCallback } from 'react'
import { api } from '../lib/api'
import { dbGoalToCurriculum } from '../utils/savedCurriculum'

export function useUserGoals() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/goals?status=active&limit=100')
      const items = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : []
      setGoals(items)
    } catch (e) {
      setError(e?.message || 'Failed to load goals')
      setGoals([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  // Same curriculum shape (months/weeks/resources/quiz/climax/reward) that
  // getSavedCurriculum() returns for a just-created goal, but built from the
  // backend goal. Pages must fall back to this when there is no
  // sessionStorage-saved goal (new tab/device/live site), otherwise they
  // render "No active goal yet" even though the API returned the goal.
  const curricula = useMemo(
    () => goals.map((g) => dbGoalToCurriculum(g)).filter(Boolean),
    [goals],
  )

  return { goals, curricula, loading, error, refresh }
}
