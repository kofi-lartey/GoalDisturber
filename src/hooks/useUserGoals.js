import { useEffect, useState, useCallback } from 'react'
import { api } from '../lib/api'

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

  return { goals, loading, error, refresh }
}
