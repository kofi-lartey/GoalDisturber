import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../lib/api'
import { curriculum as defaultCurriculum, curricula, CURRICULUM_ID } from '../data/curriculum.ai-ml'
import { STORAGE_KEYS } from '../config/system'
import { getSavedCurriculum, SAVED_CURRICULUM_ID } from '../utils/savedCurriculum'

const STORAGE_KEY = STORAGE_KEYS.curriculumProgress
const ANSWERS_KEY = 'gd_curriculum_answers_v1'

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') } catch { return {} }
}
function save(v) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(v)) } catch {}
}
function loadAnswers() {
  try { return JSON.parse(localStorage.getItem(ANSWERS_KEY) || '{}') } catch { return {} }
}
function saveAnswers(v) {
  try { localStorage.setItem(ANSWERS_KEY, JSON.stringify(v)) } catch {}
}

export function monthItems(month) {
  const items = []
  if (!month) return items
  for (const w of month.weeks || []) {
    for (const r of w.resources || []) items.push({ ...r, week: w.number, weekTitle: w.title })
  }
  if (month.quiz?.id) items.push({ id: month.quiz.id, type: 'quiz', kind: 'quiz', title: month.quiz.title, source: 'Self-check', durationMin: null, meta: month.quiz })
  if (month.climaxTask?.id) items.push({ id: month.climaxTask.id, type: 'climax', kind: 'project', title: month.climaxTask.title, source: 'Monthly climax', durationMin: null, meta: month.climaxTask })
  return items
}

export function weeksConcluded(month, isDone) {
  if (!month?.weeks?.length) return false
  return month.weeks.every((w) => w.resources.length > 0 && w.resources.every((r) => isDone(r.id)))
}

export function getCurriculumById(curriculumId) {
  if (curriculumId === SAVED_CURRICULUM_ID) return getSavedCurriculum()
  const found = curricula.find((c) => c.id === curriculumId)
  if (found) return found
  if (!curriculumId) return getSavedCurriculum() || defaultCurriculum
  // Unknown non-empty id (e.g. a backend goal _id): NOT resolvable synchronously.
  // Callers must use useResolvedCurriculum() to fetch it. Previously this fell
  // through to the saved/demo curriculum, which is why clicking a DB goal on
  // the Goals page showed the default demo curriculum instead of that goal.
  return null
}

export function getMonthById(monthId, curriculumId, curriculumOverride = null) {
  const cur = curriculumOverride || (curriculumId ? getCurriculumById(curriculumId) : (curricula.find((c) => c.months.some((m) => m.id === monthId)) || getSavedCurriculum() || defaultCurriculum))
  if (!cur) return { curriculum: null, month: null }
  return { curriculum: cur, month: cur.months.find((m) => m.id === monthId) || cur.months[0] || null }
}

/**
 * useCurriculumProgress
 *
 * When `goalId` is provided, progress is synced with the backend API.
 * When omitted, progress falls back to localStorage (existing behavior).
 */
export function useCurriculumProgress(activeCurriculum = defaultCurriculum, goalId = null) {
  const curId = activeCurriculum?.id || CURRICULUM_ID
  const [map, setMap] = useState(() => {
    if (goalId) return {}
    return load()[curId] || load()[CURRICULUM_ID] || {}
  })
  const [answers, setAnswers] = useState(() => {
    if (goalId) return {}
    return loadAnswers()[curId] || {}
  })
  const [loading, setLoading] = useState(!!goalId)

  // Load progress from backend API when goalId is provided
  useEffect(() => {
    if (!goalId) return
    let cancelled = false
    async function loadProgress() {
      try {
        const res = await api.get(`/goals/${goalId}/progress/items`)
        if (!cancelled) {
          const itemMap = {}
          const answerMap = {}
          for (const [itemId, val] of Object.entries(res?.items || {})) {
            itemMap[itemId] = val?.done || val === true
            if (val?.answer) answerMap[itemId] = val.answer
          }
          setMap(itemMap)
          setAnswers(answerMap)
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
    if (Object.keys(map).length === 0) return
    let cancelled = false
    async function syncProgress() {
      for (const [itemId, done] of Object.entries(map)) {
        try { await api.put(`/goals/${goalId}/progress/items/${itemId}`, { done }) } catch (err) { console.error(`Failed to sync progress for item ${itemId}:`, err) }
      }
    }
    syncProgress()
    return () => { cancelled = true }
  }, [goalId, map])

  // LocalStorage persistence (fallback when no goalId)
  useEffect(() => {
    if (goalId) return
    const all = load()
    all[curId] = map
    save(all)
  }, [map, goalId, curId])

  useEffect(() => {
    if (goalId) return
    const all = loadAnswers()
    all[curId] = answers
    saveAnswers(all)
  }, [answers, goalId, curId])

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

  const getAnswer = useCallback((id) => answers[id] || { links: [], files: [], note: '' }, [answers])

  const saveAnswer = useCallback(async (itemId, patch) => {
    const nextLocal = { ...(answers[itemId] || { links: [], files: [], note: '' }), ...patch, updatedAt: new Date().toISOString() }
    setAnswers((prev) => ({ ...prev, [itemId]: nextLocal }))
    if (!goalId) return { ok: true, answer: nextLocal, local: true }
    const res = await api.patch(`/goals/${goalId}/progress/items/${encodeURIComponent(itemId)}/answer`, patch)
    const saved = res?.item?.answer || nextLocal
    setAnswers((prev) => ({ ...prev, [itemId]: saved }))
    return { ok: true, answer: saved }
  }, [answers, goalId])

  const addAnswerLink = useCallback(async (itemId, link) => {
    const current = answers[itemId] || { links: [], files: [], note: '' }
    const url = String(link?.url || '').trim()
    if (!url) throw new Error('URL is required')
    if (!/^https?:\/\//i.test(url)) throw new Error('URL must start with http:// or https://')
    const links = [...(current.links || []), { url, label: String(link?.label || '').trim(), addedAt: new Date().toISOString() }]
    return saveAnswer(itemId, { links })
  }, [answers, saveAnswer])

  const removeAnswerLink = useCallback(async (itemId, linkIdOrIndex) => {
    const current = answers[itemId] || { links: [], files: [], note: '' }
    const links = (current.links || []).filter((l, idx) => (l._id || String(idx)) !== String(linkIdOrIndex))
    if (!goalId) return saveAnswer(itemId, { links })
    // if has _id use delete endpoint
    const target = (current.links || []).find((l, idx) => (l._id || String(idx)) === String(linkIdOrIndex))
    if (target?._id) {
      const res = await api.delete(`/goals/${goalId}/progress/items/${encodeURIComponent(itemId)}/answer/links/${encodeURIComponent(target._id)}`)
      const saved = res?.item?.answer || { ...current, links }
      setAnswers((prev) => ({ ...prev, [itemId]: saved }))
      return { ok: true, answer: saved }
    }
    return saveAnswer(itemId, { links })
  }, [answers, goalId, saveAnswer])

  const uploadAnswerFiles = useCallback(async (itemId, fileList) => {
    if (!goalId) throw new Error('Save/sync this goal to a backend goal before uploading files.')
    const form = new FormData()
    Array.from(fileList || []).forEach((f) => form.append('files', f))
    const res = await api.postForm(`/goals/${goalId}/progress/items/${encodeURIComponent(itemId)}/answer/files`, form)
    const saved = res?.item?.answer
    if (saved) setAnswers((prev) => ({ ...prev, [itemId]: saved }))
    return res
  }, [goalId])

  const removeAnswerFile = useCallback(async (itemId, fileId) => {
    if (!goalId) {
      const current = answers[itemId] || { links: [], files: [], note: '' }
      const files = (current.files || []).filter((f, idx) => (f._id || String(idx)) !== String(fileId))
      return saveAnswer(itemId, { files })
    }
    const res = await api.delete(`/goals/${goalId}/progress/items/${encodeURIComponent(itemId)}/answer/files/${encodeURIComponent(fileId)}`)
    const saved = res?.item?.answer
    if (saved) setAnswers((prev) => ({ ...prev, [itemId]: saved }))
    return res
  }, [answers, goalId, saveAnswer])

  const monthProgress = useCallback((month) => {
    const items = monthItems(month)
    const total = items.length
    const done = items.filter((i) => !!map[i.id]).length
    const pct = total ? Math.round((done / total) * 100) : 0
    const climaxDone = month?.climaxTask ? !!map[month.climaxTask.id] : false
    const rewardUnlocked = climaxDone
    const rewardClaimed = month?.reward ? !!map[month.reward.id + ':claimed'] : false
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

  return { map, answers, loading, isDone, toggle, setDone, getAnswer, saveAnswer, addAnswerLink, removeAnswerLink, uploadAnswerFiles, removeAnswerFile, monthProgress, overall, claimReward, curriculumProgress, curricula, overallAll, weeksConcluded }
}
