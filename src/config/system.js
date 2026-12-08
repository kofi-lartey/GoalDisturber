import { curricula } from '../data/curriculum.ai-ml'

export const STORAGE_KEYS = {
  savedGoal: 'goal-disturber-saved-goal',
  parseDraft: 'goal-disturber-parse-draft',
  aiAnswer: 'goal-disturber-ai-answer',
  curriculumProgress: 'goal-disturber-curriculum-progress-v1',
  monthProgress: 'goal-disturber-month-progress',
  unreadNudges: 'goal-disturber-unread-nudges',
}

export const PERFORMANCE_TARGETS = {
  goalCompletionPct: 80,
  quizPassPct: 90,
  searchSuccessPct: 95,
  maxClicksToAction: 2,
  maxLcpMs: 2500,
  maxInpMs: 200,
}

export function validateCurriculum(cur) {
  const issues = []
  if (!cur?.id) issues.push('missing curriculum id')
  if (!cur?.title) issues.push('missing curriculum title')
  const monthIds = new Set()
  for (const m of cur?.months || []) {
    if (!m.id) issues.push('month missing id')
    if (monthIds.has(m.id)) issues.push(`duplicate month id: ${m.id}`)
    monthIds.add(m.id)
    if (!m.goal) issues.push(`${m.id}: missing goal`)
    if (!m.quiz?.id) issues.push(`${m.id}: missing quiz`)
    if (!m.climaxTask?.id) issues.push(`${m.id}: missing climax task`)
    if (!m.reward?.id) issues.push(`${m.id}: missing reward`)
    const weeks = m.weeks || []
    if (weeks.length !== 4) issues.push(`${m.id}: expected 4 weeks, got ${weeks.length}`)
    for (const w of weeks) {
      const types = new Set((w.resources || []).map((r) => r.type))
      for (const t of ['learn','read','task']) {
        if (!types.has(t)) issues.push(`${m.id}/${w.id || w.number}: missing ${t}`)
      }
    }
  }
  return { ok: issues.length === 0, issues }
}

export function validateAllCurricula(list = curricula) {
  return list.map((c) => ({ id: c.id, title: c.title, ...validateCurriculum(c) }))
}

export function buildGoalsConfig() {
  const catalog = curricula.map((cur) => ({
    id: cur.id,
    title: cur.title,
    subtitle: cur.subtitle,
    months: cur.months.length,
    monthGoals: cur.months.map((m) => ({ id: m.id, number: m.number, title: m.title, goal: m.goal })),
  }))
  return {
    version: 1,
    generatedAt: null,
    storage: STORAGE_KEYS,
    routing: {
      goals: '#goals',
      curriculum: '#curriculum?curriculum={curriculumId}',
      month: '#curriculum-month?month={monthId}&curriculum={curriculumId}',
      checklist: '#curriculum-checklist?month={monthId}&curriculum={curriculumId}',
    },
    ownership: { scope: 'per-user', defaultVisibility: 'private', share: 'explicit' },
    progress: { itemKey: '{curriculumId}:{itemId}', rewardRule: 'climax_completed', persist: 'localStorage' },
    search: { fields: ['title', 'subtitle', 'month.title', 'month.goal', 'category', 'level', 'visibility'] },
    performance: PERFORMANCE_TARGETS,
    curricula: catalog,
    validation: validateAllCurricula(catalogIdsToCurricula(catalog)),
  }
}

function catalogIdsToCurricula() { return curricula }

export function getSystemConfig() {
  return {
    version: 1,
    goals: curricula.map((c) => ({ id: c.id, title: c.title, months: c.months.length })),
    performance: PERFORMANCE_TARGETS,
    storage: STORAGE_KEYS,
    validation: validateAllCurricula(),
  }
}
