import { monthItems } from '../hooks/useCurriculumProgress'

export function flattenIncomplete(curriculaList, isDone, limit = 12) {
  const out = []
  for (const cur of curriculaList) {
    for (const month of cur.months) {
      for (const item of monthItems(month)) {
        if (!isDone(item.id)) {
          out.push({
            id: item.id,
            title: item.title,
            type: item.type,
            kind: item.kind,
            durationMin: item.durationMin || 30,
            curriculumId: cur.id,
            curriculumTitle: cur.title,
            monthId: month.id,
            monthNumber: month.number,
            monthTitle: month.title,
            week: item.week || null,
          })
          if (out.length >= limit) return out
        }
      }
    }
  }
  return out
}

export function buildNudges({ curriculaList, monthProgress, isDone, userName = 'there' }) {
  const nudges = []
  let n = 1
  for (const cur of curriculaList) {
    const months = cur.months.map((m) => ({ m, p: monthProgress(m) }))
    const active = months.find((x) => x.p.pct > 0 && x.p.pct < 100) || months.find((x) => x.p.pct === 0)
    const completedMonth = [...months].reverse().find((x) => x.p.pct === 100)
    const behind = months.find((x, i) => x.p.pct === 0 && months.slice(0, i).some((y) => y.p.pct > 0 && y.p.pct < 100))
    const next = flattenIncomplete([cur], isDone, 1)[0]

    if (next) {
      nudges.push({
        id: `n-${n++}`,
        type: behind ? 'slipping' : 'check-in',
        goal: cur.title,
        title: behind ? `Pace slipping in Month ${behind.m.number}` : 'Next task ready',
        message: behind
          ? `${userName}, Month ${behind.m.number} has not started while Month ${active?.m?.number || ''} is in progress. Do one task today to close the gap.`
          : `Next up: ${next.title} (Month ${next.monthNumber}: ${next.monthTitle}).`,
        channel: 'In-app',
        time: 'Today',
        status: 'unread',
        href: `/curriculum-month?month=${next.monthId}&curriculum=${encodeURIComponent(cur.id)}`,
      })
    }

    if (active && active.p.pct > 0 && active.p.pct < 100) {
      nudges.push({
        id: `n-${n++}`,
        type: 'streak-risk',
        goal: cur.title,
        title: 'Keep your momentum',
        message: `Month ${active.m.number} is ${active.p.pct}% complete (${active.p.done}/${active.p.total}). Complete one more item today.`,
        channel: 'Web Push',
        time: 'Today',
        status: 'unread',
        href: `/curriculum-month?month=${active.m.id}&curriculum=${encodeURIComponent(cur.id)}`,
      })
    }

    if (completedMonth) {
      nudges.push({
        id: `n-${n++}`,
        type: 'milestone',
        goal: cur.title,
        title: `Month ${completedMonth.m.number} completed`,
        message: `You finished "${completedMonth.m.title}". Claim your reward and move to the next month.`,
        channel: 'In-app',
        time: 'Recently',
        status: 'read',
        href: `/curriculum-month?month=${completedMonth.m.id}&curriculum=${encodeURIComponent(cur.id)}`,
      })
    }
  }
  return nudges.slice(0, 8)
}

export function buildAlerts({ curriculaList, monthProgress, isDone, userName = 'there' }) {
  const alerts = []
  let i = 1
  for (const cur of curriculaList) {
    const months = cur.months.map((m) => ({ m, p: monthProgress(m) }))
    const inProgress = months.filter((x) => x.p.pct > 0 && x.p.pct < 100)
    const notStartedAfterStart = months.find((x, idx) => x.p.pct === 0 && months.slice(0, idx).some((y) => y.p.pct > 0))
    const next = flattenIncomplete([cur], isDone, 1)[0]

    if (notStartedAfterStart && next) {
      alerts.push({
        id: `a-${i++}`,
        type: 'slipping',
        tone: 'bg-amber-100 text-amber-700 border-amber-200',
        title: `Month ${notStartedAfterStart.m.number} is slipping`,
        detail: `${cur.title} · "${notStartedAfterStart.m.title}" has not started.`,
        action: 'Open goal',
        href: `/curriculum-month?month=${notStartedAfterStart.m.id}&curriculum=${encodeURIComponent(cur.id)}`,
      })
    }

    if (inProgress[0]) {
      const x = inProgress[0]
      alerts.push({
        id: `a-${i++}`,
        type: 'streak',
        tone: 'bg-soft-lavender text-electric-indigo border-electric-indigo/20',
        title: `Month ${x.m.number} in progress`,
        detail: `${cur.title} · ${x.p.done}/${x.p.total} items done (${x.p.pct}%).`,
        action: 'Continue',
        href: `/curriculum-month?month=${x.m.id}&curriculum=${encodeURIComponent(cur.id)}`,
      })
    }

    if (next && !notStartedAfterStart) {
      alerts.push({
        id: `a-${i++}`,
        type: 'reminder',
        tone: 'bg-mint-fill text-mint-text border-mint-fill',
        title: 'Next action ready',
        detail: `${cur.title} · ${next.title}`,
        action: 'Open task',
        href: `/curriculum-month?month=${next.monthId}&curriculum=${encodeURIComponent(cur.id)}`,
      })
    }
  }
  if (alerts.length === 0) {
    alerts.push({
      id: 'a-empty',
      type: 'reminder',
      tone: 'bg-mint-fill text-mint-text border-mint-fill',
      title: 'All clear',
      detail: 'No disturbance alerts right now. Pick a goal to keep momentum.',
      action: 'Open goals',
      href: '/goals',
    })
  }
  return alerts.slice(0, 6)
}
