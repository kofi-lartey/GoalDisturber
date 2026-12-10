import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../lib/api'
import { curriculum as defaultCurriculum, curricula, CURRICULUM_ID } from '../data/curriculum.ai-ml'
import { STORAGE_KEYS } from '../config/system'
import { getSavedCurriculum, SAVED_CURRICULUM_ID } from '../utils/savedCurriculum'

const STORAGE_KEY = STORAGE_KEYS.curriculumProgress

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') } catch { return {} }
}
function save(v) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(v)) } catch {}
}

export function monthItems(month) {
  const items = []
  for (const w of month.weeks) {
    for (const r of w.resources) items.push({ ...r, week: w.number, weekTitle: w.title })
  }
  items.push({ id: month.quiz.id, type: 'quiz', kind: 'quiz', title: month.quiz.title, source: 'Self-check', durationMin: null, meta: month.quiz })
  items.push({ id: month.climaxTask.id, type: 'climax', kind: 'project', title: month.climaxTask.title, source: 'Monthly climax', durationMin: null, meta: month.climaxTask })
  return items
}

export function getCurriculumById(curriculumId) {
  if (curriculumId === SAVED_CURRICULUM_ID) return getSavedCurriculum() || defaultCurriculum
  const found = curricula.find((c) => c.id === curriculumId)
  if (found) return found
  if (!curriculumId) return getSavedCurriculum() || defaultCurriculum
  return getSavedCurriculum() || defaultCurriculum
}

export function getMonthById(monthId, curriculumId) {
  const cur = curriculumId ? getCurriculumById(curriculumId) : (curricula.find((c) => c.months.some((m) => m.id === monthId)) || getSavedCurriculum() || defaultCurriculum)
  if (!cur) return { curriculum: null, month: null }
  return { curriculum: cur, month: cur.months.find((m) => m.id === monthId) || cur.months[0] || null }
}

/**
 * useCurriculumProgress
 *
 * When `goalId` is provided, progress is synced with the backend API:
 *   GET    /api/v1/goals/:goalId/progress/items
 *   PUT    /api/v1/goals/:goalId/progress/items/:itemId
 *
 * When `goalId` is omitted, progress falls back to localStorage (existing behavior).
 */
export function useCurriculumProgress(activeCurriculum = defaultCurriculum, goalId = null) {
  const [map, setMap] = useState(() => {
    if (goalId) return {}
    return load()[CURRICULUM_ID] || {}
  })
  const [loading, setLoading] = useState(!!goalId)

  // Load progress from backend API when goalId is provided
  useEffect(() => {
    if (!goalId) return
    let cancelled = false
    async function loadProgress() {
      try {
        const { items } = await api.get(`/goals/${goalId}/progress/items`)
        if (!cancelled) {
          const itemMap = {}
          for (const [itemId, val] of Object.entries(items || {})) {
            itemMap[itemId] = val.done || val === true
          }
          setMap(itemMap)
        }
      } catch (err) {
        console.error('Failed to load progress:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadProgress()
    return () => { cancelled = true }
  }, [goalId])

  // Persist progress to backend API when map changes (only when goalId is provided)
  useEffect(() => {
    if (!goalId) return
    // Skip the initial empty state
    if (Object.keys(map).length === 0) return

    let cancelled = false
    async function syncProgress() {
      // Sync each changed item to the server
      for (const [itemId, done] of Object.entries(map)) {
        try {
          await api.put(`/goals/${goalId}/progress/items/${itemId}`, { done })
        } catch (err) {
          console.error(`Failed to sync progress for item ${itemId}:`, err)
        }
      }
    }
    syncProgress()
    return () => { cancelled = true }
  }, [goalId, map])

  // LocalStorage persistence (fallback when no goalId)
  useEffect(() => {
    if (goalId) return
    const all = load()
    all[CURRICULUM_ID] = map
    save(all)
  }, [map])

  const isDone = useCallback((id) => !!map[id], [map])
  const toggle = useCallback((id) => {
    setMap((prev) => {
      const next = { ...prev }
      if (next[id]) delete next[id]; else next[id] = true
      return next
    })
  }, [])
  const setDone = useCallback((id, val) => {
    setMap((prev) => {
      const next = { ...prev }
      if (val) next[id] = true; else delete next[id]
      return next
    })
  }, [])

  const monthProgress = useCallback((month) => {
    const items = monthItems(month)
    const total = items.length
    const done = items.filter((i) => !!map[i.id]).length
    const pct = total ? Math.round((done / total) * 100) : 0
    const climaxDone = !!map[month.climaxTask.id]
    const rewardUnlocked = climaxDone
    const rewardClaimed = !!map[month.reward.id + ':claimed']
    return { total, done, pct, climaxDone, rewardUnlocked, rewardClaimed }
  }, [map])

  const curriculumProgress = useCallback((cur) => {
    let total = 0, done = 0, rewards = 0, monthsDone = 0
    for (const m of cur.months) {
      const mp = monthProgress(m)
      total += mp.total; done += mp.done
      if (mp.rewardUnlocked) rewards++
      if (mp.pct === 100) monthsDone++
    }
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0, rewards, monthsDone, monthsTotal: cur.months.length }
  }, [monthProgress])

  const overall = useMemo(() => curriculumProgress(activeCurriculum), [curriculumProgress, activeCurriculum])

  const claimReward = useCallback((month) => {
    if (!map[month.climaxTask.id]) return false
    setMap((prev) => ({ ...prev, [month.reward.id + ':claimed']: Date.now() }))
    return true
  }, [map])

  const overallAll = useMemo(() => {
    let total = 0, done = 0, rewards = 0, monthsDone = 0, monthsTotal = 0
    for (const cur of curricula) {
      const p = curriculumProgress(cur)
      total += p.total; done += p.done; rewards += p.rewards; monthsDone += p.monthsDone; monthsTotal += p.monthsTotal
    }
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0, rewards, monthsDone, monthsTotal, goalsTotal: curricula.length }
  }, [curriculumProgress])

  return { map, loading, isDone, toggle, setDone, monthProgress, overall, claimReward, curriculumProgress, curricula, overallAll }
}
