const WEEKS_PER_MONTH = 4
const DAY_MS = 86400000

function toInt(value) {
  const n = Number(value)
  return Number.isFinite(n) ? Math.trunc(n) : null
}

function firstPositive(...values) {
  for (const value of values) {
    const n = toInt(value)
    if (n !== null && n > 0) return n
  }
  return null
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function parseBadge(badge) {
  if (!badge || typeof badge !== 'string') return {}
  const progress = badge.match(/(\d+)\s*%/)?.[1]
  const month = badge.match(/M(\d+)\s*\/\s*(\d+)/)
  return {
    progress: progress !== undefined ? Number(progress) : null,
    currentMonth: month ? Number(month[1]) : null,
    totalMonths: month ? Number(month[2]) : null,
  }
}

function planMonthCount(goal) {
  if (Array.isArray(goal.plan?.months) && goal.plan.months.length) return goal.plan.months.length
  if (Array.isArray(goal.monthsData) && goal.monthsData.length) return goal.monthsData.length
  if (Array.isArray(goal.months) && goal.months.length) return goal.months.length
  if (Array.isArray(goal.plan?.steps) && goal.plan.steps.length) return goal.plan.steps.length
  return null
}

function planWeekCount(goal) {
  const months = Array.isArray(goal.plan?.months) ? goal.plan.months : Array.isArray(goal.months) ? goal.months : []
  if (!months.length) return null
  const total = months.reduce((sum, m) => sum + (Array.isArray(m?.weeks) ? m.weeks.length : 0), 0)
  return total > 0 ? total : null
}

function progressOf(goal, badgeProgress) {
  const raw = goal.progressPercentage ?? (typeof goal.progress === 'object' && goal.progress !== null ? goal.progress.pct : goal.progress) ?? badgeProgress
  const n = Number(raw)
  return Number.isFinite(n) ? clamp(n, 0, 100) : 0
}

/**
 * Resolve the viewer's current position on a goal's timeline.
 *
 * Priority for month/week: explicit currentMonth/currentWeek (or weekOfMonth)
 * fields, then elapsed time since startDate/createdAt (4 weeks per month,
 * matching the curriculum shape), then progress-derived position, then
 * Month 1 / Week 1 for a goal that has just started (e.g. 0% progress).
 */
export function resolveGoalTimeline(goal = {}, now = new Date()) {
  const badge = parseBadge(goal.badge)
  const totalMonths = firstPositive(
    goal.durationMonths,
    goal.totalMonths,
    Array.isArray(goal.months) ? goal.months.length : goal.months,
    planMonthCount(goal),
    badge.totalMonths,
  )
  const totalWeeks = firstPositive(goal.totalWeeks, goal.weeksTotal, planWeekCount(goal)) || (totalMonths ? totalMonths * WEEKS_PER_MONTH : null)
  const progress = progressOf(goal, badge.progress)

  let currentMonth = firstPositive(goal.currentMonth, badge.currentMonth)
  let currentWeek = firstPositive(goal.currentWeek)
  let weekOfMonth = firstPositive(goal.weekOfMonth, goal.weekInMonth)

  const startMs = Date.parse(goal.startDate || goal.startedAt || goal.createdAt || '')
  const hasStart = Number.isFinite(startMs)

  if ((currentMonth === null || currentWeek === null) && hasStart) {
    const elapsedDays = Math.max(0, Math.floor((now.getTime() - startMs) / DAY_MS))
    const elapsedWeek = Math.floor(elapsedDays / 7) + 1
    if (currentWeek === null) currentWeek = totalWeeks ? clamp(elapsedWeek, 1, totalWeeks) : elapsedWeek
    if (currentMonth === null) {
      const byWeek = Math.floor((currentWeek - 1) / WEEKS_PER_MONTH) + 1
      currentMonth = totalMonths ? clamp(byWeek, 1, totalMonths) : byWeek
    }
  }

  if (currentWeek !== null && currentMonth === null) {
    const byWeek = Math.floor((currentWeek - 1) / WEEKS_PER_MONTH) + 1
    currentMonth = totalMonths ? clamp(byWeek, 1, totalMonths) : byWeek
  }

  if (currentMonth === null && progress > 0 && totalMonths) {
    currentMonth = clamp(Math.ceil((progress / 100) * totalMonths), 1, totalMonths)
  }
  if (currentMonth === null) currentMonth = 1
  if (totalMonths) currentMonth = clamp(currentMonth, 1, totalMonths)

  if (weekOfMonth === null) {
    if (currentWeek !== null) {
      weekOfMonth = ((currentWeek - 1) % WEEKS_PER_MONTH) + 1
    } else if (progress > 0 && totalMonths) {
      const intoMonth = (progress / 100) * totalMonths - (currentMonth - 1)
      weekOfMonth = intoMonth > 0 ? clamp(Math.floor(intoMonth * WEEKS_PER_MONTH) + 1, 1, WEEKS_PER_MONTH) : 1
    } else {
      weekOfMonth = 1
    }
  }
  weekOfMonth = clamp(weekOfMonth, 1, WEEKS_PER_MONTH)

  if (currentWeek === null) {
    currentWeek = (currentMonth - 1) * WEEKS_PER_MONTH + weekOfMonth
  }
  if (totalWeeks) currentWeek = clamp(currentWeek, 1, totalWeeks)

  if (progress >= 100 && totalMonths && totalWeeks) {
    currentMonth = totalMonths
    currentWeek = totalWeeks
    weekOfMonth = ((totalWeeks - 1) % WEEKS_PER_MONTH) + 1
  }

  return {
    progress,
    durationMonths: totalMonths,
    totalMonths,
    currentMonth,
    totalWeeks,
    currentWeek,
    weekOfMonth,
    weeksPerMonth: WEEKS_PER_MONTH,
  }
}

export { WEEKS_PER_MONTH }
