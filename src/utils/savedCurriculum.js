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

export function savedPlanToCurriculum(saved) {
  if (!saved?.plan?.length) return null;
  const meta = saved.meta || {};
  const months = saved.plan.map((m, mi) => {
    const monthNum = m.number || mi + 1;
    const mid = m.id || `sm${monthNum}`;
    const weeks = (m.weeks || []).map((w, wi) => {
      const wn = w.number || wi + 1;
      const wid = w.id || `${mid}w${wn}`;
      const resources = [];
      if (w.learn) resources.push(asResource('learn', `${wid}-learn`, w.learn, { links: w.learnLinks || [], url: (w.learnLinks||[])[0] || '' }));
      if (w.read) resources.push(asResource('read', `${wid}-read`, w.read, { links: w.readLinks || [], url: (w.readLinks||[])[0] || '' }));
      if (w.task) resources.push(asResource('task', `${wid}-task`, w.task, { links: w.taskLinks || [], url: (w.taskLinks||[])[0] || '' }));
      return { id: wid, number: wn, title: w.title || `Week ${wn}`, resources };
    });
    if (!weeks.length && Array.isArray(m.tasks) && m.tasks.length) {
      weeks.push({ id: `${mid}w1`, number: 1, title: 'Tasks', resources: m.tasks.map((t, i) => asResource(t.kind || 'task', t.id || `${mid}t${i+1}`, t.text || 'Task', { links: t.links || [] })) });
    }
    const quizText = (m.quizzes || []).map(q => q.text).filter(Boolean).join(' ') || 'Review this month and answer the key questions.';
    const climaxText = (m.projects || []).map(p => p.text).filter(Boolean).join(' ') || 'Complete a monthly capstone task.';
    const rewardText = (m.rewards || []).map(r => r.text).filter(Boolean).join(' ') || 'Claim your reward.';
    return { id: mid, number: monthNum, title: m.title || `Month ${monthNum}`, goal: m.goal || '', weeks, quiz: { id: `${mid}-quiz`, title: 'Month Quiz', prompt: quizText, pass: 'You can explain the answers clearly.' }, climaxTask: { id: `${mid}-climax`, title: climaxText, deliverables: [] }, reward: { id: `${mid}-reward`, title: rewardText } };
  });
  return { id: SAVED_CURRICULUM_ID, title: meta.goalTitle || meta.rawText || 'My Goal', subtitle: `${months.length}-month plan${meta.level ? ' - ' + meta.level : ''}`, months };
}

export function getSavedCurriculum() {
  return savedPlanToCurriculum(loadSavedGoalPlan());
}
