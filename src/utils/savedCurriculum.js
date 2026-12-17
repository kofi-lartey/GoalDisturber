import { normalizeQuizQuestions } from './quiz.js';

export const SAVED_CURRICULUM_ID = 'saved';

export function loadSavedGoalPlan() {
  try {
    const raw = sessionStorage.getItem('goal-disturber-saved-goal');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.plan)) return null;
    return parsed;
  } catch { return null; }
}

function asResource(type, id, title, meta = {}) {
  return { id, type, kind: type === 'learn' ? 'learn' : type === 'read' ? 'read' : 'task', title, source: meta.source || '', durationMin: meta.durationMin || null, url: meta.url || '', links: meta.links || [] };
}

function textOf(item) {
  return item?.text || item?.title || item?.prompt || '';
}

function pickCanonicalQuiz(items) {
  const list = (Array.isArray(items) ? items : []).filter(Boolean);
  if (!list.length) return null;
  // Prefer the last item with actual question content; otherwise the last item.
  for (let i = list.length - 1; i >= 0; i--) {
    const q = list[i];
    const hasQuestions = Array.isArray(q?.questions) && q.questions.some((v) => String(v || '').trim());
    if (hasQuestions) return q;
  }
  return list[list.length - 1];
}

function planMonthsToCurriculumMonths(months, { monthIdPrefix }) {
  return months.map((m, mi) => {
    const monthNum = m.number || mi + 1;
    const mid = m.id || `${monthIdPrefix}${monthNum}`;
    const weeks = (m.weeks || []).map((w, wi) => {
      const wn = w.number || wi + 1;
      const wid = w.id || `${mid}w${wn}`;
      const resources = [];
      if (Array.isArray(w.resources) && w.resources.length) {
        for (const r of w.resources) resources.push(asResource(r.type || 'task', r.id, r.title, { source: r.source, durationMin: r.durationMin, url: r.url, links: r.links || [] }));
      } else if (Array.isArray(w.items) && w.items.length) {
        for (const it of w.items) resources.push(asResource(it.type || 'task', it.id, textOf(it), { links: it.links || [] }));
      } else {
        if (w.learn) resources.push(asResource('learn', `${wid}-learn`, w.learn, { links: w.learnLinks || [], url: (w.learnLinks || [])[0] || '' }));
        if (w.read) resources.push(asResource('read', `${wid}-read`, w.read, { links: w.readLinks || [], url: (w.readLinks || [])[0] || '' }));
        if (w.task) resources.push(asResource('task', `${wid}-task`, w.task, { links: w.taskLinks || [], url: (w.taskLinks || [])[0] || '' }));
      }
      const weekQuizItems = Array.isArray(w.quizzes) && w.quizzes.length ? w.quizzes : w.quiz ? [w.quiz] : [];
      const canonicalWeekQuiz = pickCanonicalQuiz(weekQuizItems);
      const weekQuizText = textOf(canonicalWeekQuiz) || `Review Week ${wn} and answer the key questions.`;
      const weekQuizQuestions = normalizeQuizQuestions(
        Array.isArray(canonicalWeekQuiz?.questions) ? canonicalWeekQuiz.questions : [],
        Array.isArray(canonicalWeekQuiz?.answers) ? canonicalWeekQuiz.answers : [],
      );
      const weekQuiz = canonicalWeekQuiz ? { id: `${wid}-quiz`, title: canonicalWeekQuiz?.title || `Week ${wn} Quiz`, prompt: weekQuizText, pass: canonicalWeekQuiz?.pass || 'You can explain the answers clearly.', questions: weekQuizQuestions } : null;
      return { id: wid, number: wn, title: w.title || `Week ${wn}`, resources, quiz: weekQuiz };
    });
    if (!weeks.length && Array.isArray(m.tasks) && m.tasks.length) {
      weeks.push({ id: `${mid}w1`, number: 1, title: 'Tasks', resources: m.tasks.map((t, i) => asResource(t.kind || 'task', t.id || `${mid}t${i + 1}`, textOf(t) || 'Task', { links: t.links || [] })) });
    }
    const quizItems = m.quizzes?.length ? m.quizzes : m.quiz ? [m.quiz] : [];
    const canonicalMonthQuiz = pickCanonicalQuiz(quizItems);
    const quizText = textOf(canonicalMonthQuiz) || 'Review this month and answer the key questions.';
    const climaxItems = m.climax?.length ? m.climax : m.projects?.length ? m.projects : m.climaxTask ? [m.climaxTask] : [];
    const climaxText = climaxItems.map(textOf).filter(Boolean).join(' ') || 'Complete a monthly capstone task.';
    const rewardItems = m.rewards?.length ? m.rewards : m.reward ? [m.reward] : [];
    const rewardText = rewardItems.map(textOf).filter(Boolean).join(' ') || 'Claim your reward.';
    const quizQuestions = normalizeQuizQuestions(
      Array.isArray(canonicalMonthQuiz?.questions) ? canonicalMonthQuiz.questions : [],
      Array.isArray(canonicalMonthQuiz?.answers) ? canonicalMonthQuiz.answers : [],
    );
    return {
      id: mid,
      number: monthNum,
      title: m.title || `Month ${monthNum}`,
      goal: m.goal || '',
      weeks,
      quiz: { id: `${mid}-quiz`, title: canonicalMonthQuiz?.title || 'Month Quiz', prompt: quizText, pass: canonicalMonthQuiz?.pass || 'You can explain the answers clearly.', questions: quizQuestions },
      climaxTask: { id: `${mid}-climax`, title: climaxText, deliverables: climaxItems[0]?.deliverables || [] },
      reward: { id: `${mid}-reward`, title: rewardText },
    };
  });
}

export function savedPlanToCurriculum(saved) {
  if (!saved?.plan?.length) return null;
  const meta = saved.meta || {};
  const months = planMonthsToCurriculumMonths(saved.plan, { monthIdPrefix: 'sm' });
  return { id: SAVED_CURRICULUM_ID, title: meta.goalTitle || meta.rawText || 'My Goal', subtitle: `${months.length}-month plan${meta.level ? ' - ' + meta.level : ''}`, months };
}

export function getSavedCurriculum() {
  return savedPlanToCurriculum(loadSavedGoalPlan());
}

// Converts a backend goal ({ _id, title, level, plan: { months: [...] } })
// into a curriculum whose id IS the goal id, so links of the form
// /curriculum?curriculum=<goalId> (and the month/checklist pages below them)
// round-trip to this exact goal instead of any static demo curriculum.
export function dbGoalToCurriculum(goal) {
  const monthsSource = Array.isArray(goal?.plan?.months) ? goal.plan.months : Array.isArray(goal?.plan) ? goal.plan : null;
  if (!goal || !monthsSource?.length) return null;
  const goalId = String(goal._id || goal.id || 'db-goal');
  const months = planMonthsToCurriculumMonths(monthsSource, { monthIdPrefix: `${goalId}-m` });
  return {
    id: goalId,
    goalId,
    isDbGoal: true,
    title: goal.title || 'My Goal',
    subtitle: `${months.length}-month plan${goal.level ? ' - ' + goal.level : ''}`,
    months,
  };
}
