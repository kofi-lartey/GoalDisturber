import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Check, Save, Globe, Lock, Info, Loader2, Plus, Trash2, ChevronDown, ChevronRight, Trophy, RefreshCw, Pencil, X } from 'lucide-react'
import { Button } from '../components/ui'
import { Link } from 'react-router-dom'
import { SmartLink } from '../components/curriculum/SmartLink'

const STORAGE = { answer: 'goal-disturber-ai-answer', draft: 'goal-disturber-parse-draft', saved: 'goal-disturber-saved-goal' }
const FALLBACK = `MONTH 1 - Foundations
MONTH GOAL: Build a solid base for the goal.
WEEK 1 - Setup
LEARN: Official getting-started tutorial (https://example.com/getting-started) (30m)
READ: Official documentation intro (20m)
TASK: Set up your workspace and complete the first exercise (45m)
PRACTICAL EXAMPLE: Input: a fresh workspace; Output: the first exercise runs without setup errors
WEEK 2 - Core Concepts
LEARN: Beginner video lesson from a trusted channel (45m)
READ: Beginner guide chapter on core concepts (20m)
TASK: Practice the core concept with 5 small exercises (45m)
PRACTICAL EXAMPLE: Input: exercises 1 to 5 from the guide; Output: all 5 exercises completed and checked
WEEK 3 - Applied Practice
LEARN: Hands-on walkthrough video (45m)
READ: How-to article from official docs (20m)
TASK: Build a small working example from scratch (60m)
PRACTICAL EXAMPLE: Input: a one-paragraph example spec; Output: a small working example built from scratch
WEEK 4 - Review
LEARN: Summary/crash-course video (30m)
READ: Cheat sheet or reference page (15m)
TASK: Refactor and document your small example (45m)
PRACTICAL EXAMPLE: Input: the Week 3 example; Output: a refactored, documented version of it
QUIZ: Monthly comprehension check - choose the best answer for each question
QUIZ_Q1: What should exist before you start the first exercise? A) A finished project; B) A working setup; C) A deployed app; D) A payment plan
QUIZ_Q2: Which items should name the exact section to complete? A) LEARN and READ; B) REWARD; C) QUIZ; D) CLIMAX
QUIZ_Q3: What makes a practice task checkable? A) A vague topic; B) A long description; C) A concrete mini-deliverable; D) A favorite video
QUIZ_Q4: What should a PRACTICAL EXAMPLE show? A) A slogan; B) A due date; C) A reward; D) Input and expected output
QUIZ_Q5: When should the climax task happen? A) Before Week 1; B) After Weeks 1-4 combine into one project; C) Instead of practice; D) Only next year
QUIZ_A1: B) A working setup
QUIZ_A2: A) LEARN and READ
QUIZ_A3: C) A concrete mini-deliverable
QUIZ_A4: D) Input and expected output
QUIZ_A5: B) After Weeks 1-4 combine into one project
MONTHLY CLIMAX TASK: Ship a small public project that combines weeks 1-4
REWARD: Take a favorite guilt-free break after shipping the project`

function uid(p) { return `${p}-${Math.random().toString(36).slice(2, 8)}` }

function sanitizeUrl(u) {
  if (!u) return ''
  let s = String(u).trim()
  const md = s.indexOf('](')
  if (md !== -1) s = s.slice(0, md)
  s = s.replace(/[.,;:!\\\]]+$/, '')
  try { const p = new URL(s); return (p.protocol === 'http:' || p.protocol === 'https:') ? p.toString() : '' } catch { return '' }
}

function extractLinks(text) {
  return (text.match(/https?:\/\/[^\s)"'\]]+/g) || [])
    .map(sanitizeUrl)
    .filter(Boolean)
}
function parsePlan(text) {
  const out = []
  let month = null
  let week = null
  text.split('\n').forEach((raw) => {
    const line = raw.trim()
    if (!line) return
    const m = line.match(/^MONTH\s+(\d+)\s*[-–:]\s*(.+)$/i)
    if (m) {
      month = { id: uid('m'), number: Number(m[1]), title: m[2].trim(), goal: '', weeks: [], tasks: [], quizzes: [], projects: [], rewards: [] }
      out.push(month); week = null; return
    }
    if (!month) return
    const mGoal = line.match(/^MONTH\s+GOAL\s*[:-]\s*(.+)$/i)
    const mWeek = line.match(/^WEEK\s+(\d+)\s*[-–:]\s*(.+)$/i)
    const mLearn = line.match(/^LEARN\s*[:-]\s*(.+)$/i)
    const mRead = line.match(/^READ\s*[:-]\s*(.+)$/i)
    const mTask = line.match(/^(?:TASK|DRILL)\s*[:-]\s*(.+)$/i)
    const mPractical = line.match(/^(?:PRACTICAL\s+EXAMPLE|EXAMPLE)\s*[:-]\s*(.+)$/i)
    const mQuiz = line.match(/^QUIZ\s*[:-]\s*(.+)$/i)
    const mQuizQ = line.match(/^QUIZ_Q\d*\s*[:-]\s*(.+)$/i)
    const mQuizA = line.match(/^QUIZ_A\d*\s*[:-]\s*(.+)$/i)
    const mWeekQuiz = line.match(/^WEEKLY\s+QUIZ\s*[:-]\s*(.+)$/i)
    const mWeekQuizQ = line.match(/^Q\d+\s*[:-]\s*(.+)$/i)
    const mWeekQuizA = line.match(/^(?:WEEKLY_)?A\d+\s*[:-]\s*(.+)$/i)
    const mClimax = line.match(/^(?:MONTHLY\s+CLIMAX\s+TASK|CLIMAX\s+TASK|PROJECT)\s*[:-]\s*(.+)$/i)
    const mReward = line.match(/^REWARD\s*[:-]\s*(.+)$/i)

    if (mGoal) { month.goal = mGoal[1].trim(); return }
    if (mWeek) { week = { id: uid('w'), number: Number(mWeek[1]), title: mWeek[2].trim(), learn: '', read: '', task: '', practicalExample: '', learnLinks: [], readLinks: [], taskLinks: [], quiz: null }; month.weeks.push(week); return }
    if (mLearn) { if (week) { week.learn = mLearn[1].trim(); week.learnLinks = extractLinks(mLearn[1]) } else month.tasks.push({ id: uid('t'), text: mLearn[1].trim(), kind: 'learn', links: extractLinks(mLearn[1]) }); return }
    if (mRead) { if (week) { week.read = mRead[1].trim(); week.readLinks = extractLinks(mRead[1]) } else month.tasks.push({ id: uid('t'), text: mRead[1].trim(), kind: 'read', links: extractLinks(mRead[1]) }); return }
    if (mTask) { if (week) { week.task = mTask[1].trim(); week.taskLinks = extractLinks(mTask[1]) } else month.tasks.push({ id: uid('t'), text: mTask[1].trim(), kind: 'task', links: extractLinks(mTask[1]) }); return }
    if (mPractical) { if (week) week.practicalExample = mPractical[1].trim(); return }
    if (mWeekQuiz) { if (week) { week.quiz = { id: uid('wq'), text: mWeekQuiz[1].trim(), questions: [], answers: [] } }; return }
    if (mWeekQuizQ) { if (week && week.quiz) week.quiz.questions.push(mWeekQuizQ[1].trim()); return }
    if (mWeekQuizA) { if (week && week.quiz) { week.quiz.answers.push(mWeekQuizA[1].trim()); return } }
    if (mQuiz) { month.quizzes.push({ id: uid('q'), text: mQuiz[1].trim(), questions: [], answers: [] }); return }
    if (mQuizQ) { const q = month.quizzes[month.quizzes.length - 1]; if (q) q.questions.push(mQuizQ[1].trim()); return }
    if (mQuizA) { const q = month.quizzes[month.quizzes.length - 1]; if (q) q.answers.push(mQuizA[1].trim()); return }
    if (mClimax) { month.projects.push({ id: uid('p'), text: mClimax[1].trim() }); return }
    if (mReward) { month.rewards.push({ id: uid('r'), text: mReward[1].trim() }); return }
  })
  // Back-compat: if no weeks parsed but tasks exist, keep them as-is
  return out
}

function normalizePlan(plan) {
  const pickLinks = (text, existing) => {
    const fromText = extractLinks(text || '')
    if (fromText.length) return fromText
    return (Array.isArray(existing) ? existing : []).map(sanitizeUrl).filter(Boolean)
  }
  return (Array.isArray(plan) ? plan : []).map((m) => ({
    id: m.id || uid('m'),
    number: m.number || 0,
    title: m.title || '',
    goal: m.goal || '',
    weeks: Array.isArray(m.weeks) ? m.weeks.map((w) => ({ id: w.id || uid('w'), number: w.number || 0, title: w.title || '', learn: w.learn || '', read: w.read || '', task: w.task || '', practicalExample: w.practicalExample || '', quiz: w.quiz || null, learnLinks: pickLinks(w.learn, w.learnLinks), readLinks: pickLinks(w.read, w.readLinks), taskLinks: pickLinks(w.task, w.taskLinks) })) : [],
    tasks: Array.isArray(m.tasks) ? m.tasks : [],
    quizzes: Array.isArray(m.quizzes) ? m.quizzes.map((q) => ({ id: q.id || uid('q'), text: q.text || '', questions: Array.isArray(q.questions) ? q.questions : [], answers: Array.isArray(q.answers) ? q.answers : [] })) : [],
    projects: Array.isArray(m.projects) ? m.projects : [],
    rewards: Array.isArray(m.rewards) ? m.rewards : [],
  }))
}

export default function ParsePage() {
  const initial = useMemo(() => {
    if (typeof window === 'undefined') return { plan: [], fellBack: false, meta: {} }
    const draft = sessionStorage.getItem(STORAGE.draft)
    if (draft) { try { const p = JSON.parse(draft); if (Array.isArray(p)) return { plan: normalizePlan(p), fellBack: false, meta: {} }; return { plan: normalizePlan(p?.plan), fellBack: false, meta: p?.meta || {} } } catch {} }
    const answer = sessionStorage.getItem(STORAGE.answer) || ''
    let meta = {}; try { meta = JSON.parse(sessionStorage.getItem('goal-disturber-description') || '{}') } catch {}
    if (!answer.trim()) return { plan: parsePlan(FALLBACK), fellBack: true, meta }
    return { plan: normalizePlan(parsePlan(answer)), fellBack: false, meta }
  }, [])

  const [plan, setPlan] = useState(initial.plan)
  const [visibility, setVisibility] = useState(initial.meta?.visibility === 'private' ? 'private' : 'public')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [openMonths, setOpenMonths] = useState(() => new Set(initial.plan.map((m) => m.id)))
  const [manualLinks, setManualLinks] = useState({})
  const [editing, setEditing] = useState({}) // key -> true

  const isEditing = (key) => !!editing[key]
  const startEdit = (key) => { if (saved) return; setEditing((p) => ({ ...p, [key]: true })) }
  const stopEdit = (key) => setEditing((p) => { const n = { ...p }; delete n[key]; return n })
  const toggleEdit = (key) => { if (saved) return; setEditing((p) => ({ ...p, [key]: !p[key] })) }

  useEffect(() => { try { sessionStorage.setItem(STORAGE.draft, JSON.stringify({ plan, meta: { ...(initial.meta || {}), visibility } })) } catch {} }, [plan, visibility, initial.meta])

  const startLabel = useMemo(() => {
    const m = initial.meta || {}
    const month = typeof m.startMonth === 'number' ? m.startMonth : null
    const day = typeof m.startDay === 'number' ? m.startDay : null
    const names = ['January','February','March','April','May','June','July','August','September','October','November','December']
    return month !== null && day !== null ? `${names[month]} ${day}` : null
  }, [initial.meta])

  const totals = useMemo(() => ({
    months: plan.length,
    weeks: plan.reduce((n, m) => n + (m.weeks?.length || 0), 0),
    actions: plan.reduce((n, m) => n + (m.weeks?.length || 0) + (m.tasks?.length || 0), 0),
    quizzes: plan.reduce((n, m) => n + m.quizzes.length, 0),
    climaxes: plan.reduce((n, m) => n + m.projects.length, 0),
    rewards: plan.reduce((n, m) => n + (m.rewards?.length || 0), 0),
  }), [plan])

  const updateItem = (mid, type, id, text) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, [type]: m[type].map((i) => i.id === id ? { ...i, text } : i) })) }
  const addItem = (mid, type) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, [type]: [...m[type], type === 'quizzes' ? { id: uid(type[0]), text: '', questions: [], answers: [] } : { id: uid(type[0]), text: '' }] })) }
  const removeItem = (mid, type, id) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, [type]: m[type].filter((i) => i.id !== id) })) }
  const updateWeek = (mid, wid, field, value) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, weeks: m.weeks.map((w) => w.id === wid ? { ...w, [field]: value } : w) })) }
  const addManualLink = (mid, wid, field, url) => {
    const clean = sanitizeUrl(url)
    if (!saved && clean) { setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, weeks: m.weeks.map((w) => w.id === wid ? { ...w, [`${field}Links`]: [...(w[`${field}Links`] || []), clean] } : w) })) }
  }
  const updateManualLink = (mid, wid, field, idx, url) => { if (saved) return; const clean = sanitizeUrl(url) || url; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, weeks: m.weeks.map((w) => w.id === wid ? { ...w, [`${field}Links`]: (w[`${field}Links`] || []).map((u, i) => i === idx ? clean : u) } : w) })) }
  const removeManualLink = (mid, wid, field, idx) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, weeks: m.weeks.map((w) => w.id === wid ? { ...w, [`${field}Links`]: (w[`${field}Links`] || []).filter((_, i) => i !== idx) } : w) })) }
  const updateWeekQuiz = (mid, wid, field, value) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, weeks: m.weeks.map((w) => w.id === wid ? { ...w, quiz: w.quiz ? updateWeekQuizField(w.quiz, field, value) : null } : w) })) }
  const removeWeekQuizEntry = (mid, wid, key, idx) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, weeks: m.weeks.map((w) => w.id === wid ? { ...w, quiz: w.quiz ? { ...w.quiz, [key]: (w.quiz[key] || []).filter((_, i) => i !== idx) } : null } : w) })) }
  const updateWeekQuizField = (quiz, field, value) => {
    if (field === 'text') return { ...quiz, text: value }
    if (field === 'addQuestion') return { ...quiz, questions: [...(quiz.questions || []), ''] }
    if (field === 'addAnswer') return { ...quiz, answers: [...(quiz.answers || []), ''] }
    const [key, idx] = field.split('.')
    const arr = quiz[key] || []
    arr[Number(idx)] = value
    return { ...quiz, [key]: arr }
  }
  const updateQuizEntry = (mid, qid, key, idx, value) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, quizzes: m.quizzes.map((qz) => qz.id !== qid ? qz : { ...qz, [key]: (qz[key] || []).map((v, i) => i === idx ? value : v) }) })) }
  const removeQuizEntry = (mid, qid, key, idx) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, quizzes: m.quizzes.map((qz) => qz.id !== qid ? qz : { ...qz, [key]: (qz[key] || []).filter((_, i) => i !== idx) }) })) }
  const addQuizEntry = (mid, qid, key) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, quizzes: m.quizzes.map((qz) => qz.id !== qid ? qz : { ...qz, [key]: [...(qz[key] || []), ''] }) })) }
  const updateMonthField = (mid, field, value) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, [field]: value })) }
  const toggleMonth = (id) => setOpenMonths((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })

  const saveGoal = useCallback(async () => {
    if (!plan.length || saving || saved) return
    setSaving(true)
    try {
      const meta = { ...(initial.meta || {}), visibility }
      const payload = {
        title: meta.goalTitle || meta.rawText || plan[0]?.title || 'My Goal',
        category: meta.category || 'General',
        level: meta.level || 'Beginner',
        durationMonths: meta.duration || plan.length,
        visibility,
        source: 'ai_plan',
        startDate: meta.startDate || undefined,
          plan: { months: plan.map((m) => ({ number: m.number, goal: m.goal, title: m.title, weeks: (m.weeks || []).map((w) => ({ number: w.number, title: w.title, learn: w.learn, read: w.read, task: w.task, practicalExample: w.practicalExample || '', quiz: w.quiz || null, learnLinks: w.learnLinks||[], readLinks: w.readLinks||[], taskLinks: w.taskLinks||[] })), quizzes: (m.quizzes || []).map((q) => ({ ...q, questions: q.questions || [], answers: q.answers || [] })), climax: m.projects || [], rewards: m.rewards || [] })) },

      }
      try { await (await import('../lib/api')).api.post('/goals', payload) } catch {}
      sessionStorage.setItem(STORAGE.saved, JSON.stringify({ plan, meta, savedAt: new Date().toISOString() }))
      sessionStorage.removeItem(STORAGE.draft)
    } catch {}
    setSaving(false); setSaved(true)
  }, [plan, saving, saved, initial.meta, visibility])

  return (
    <div className="min-h-screen w-full bg-[#f5f6fb] text-charcoal antialiased dark:bg-dark-surface-variant dark:text-dark-on-surface">
      <main className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12">
        <Link to="/import" className="inline-flex items-center gap-2 font-headline text-label-sm text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant"><ArrowLeft className="h-4 w-4" /> Back</Link>
        <h1 className="mt-4 font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Review your plan</h1>
        <p className="mt-2 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Edit items, choose privacy, then save. Privacy is set at creation and cannot be changed after saving.</p>

        {initial.fellBack && <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-label-sm text-amber-800"><Info className="mt-0.5 h-4 w-4 shrink-0" /><span>No AI answer found - showing a demo plan.</span></div>}

        <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="flex flex-col gap-4">
            {plan.map((month) => {
              const open = openMonths.has(month.id)
              return (
                <div key={month.id} className="rounded-2xl border border-hairline bg-light-surface dark:border-dark-outline dark:bg-dark-surface">
                  <button type="button" onClick={() => toggleMonth(month.id)} className="flex w-full items-center justify-between gap-3 p-4 text-left">
                    <div className="min-w-0">
                      <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">Month {month.number}: {month.title || 'Untitled'}</h2>
                      {month.goal && <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">{month.goal}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="hidden sm:inline text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{month.weeks?.length || 0} weeks</span>
                      {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </div>
                  </button>

                  {open && (
                    <div className="border-t border-hairline p-4 dark:border-dark-outline">
                      <label className="block">
                        <span className="font-headline text-label-xs uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">Month goal</span>
                        <input value={month.goal} disabled={saved} onChange={(e) => updateMonthField(month.id, 'goal', e.target.value)} placeholder="One sentence outcome for this month" className="mt-1 w-full rounded-lg border border-hairline bg-shell-surface px-3 py-2 font-body text-body-sm text-charcoal outline-none focus:border-electric-indigo disabled:opacity-70 dark:border-dark-outline dark:bg-dark-surface-variant dark:text-dark-on-surface" />
                      </label>

                      {/* Weeks */}
                      {month.weeks?.length > 0 && (
                        <div className="mt-4 flex flex-col gap-3">
                          <p className="font-headline text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">Weeks</p>
                          {month.weeks.map((w) => (
                            <div key={w.id} className="rounded-xl border border-hairline bg-shell-surface/60 p-3 dark:border-dark-outline dark:bg-dark-surface-variant/40">
                              <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Week {w.number}: {w.title || 'Untitled'}</p>
                              <div className="mt-2 grid gap-2">
                                {[
                                  ['learn', 'Learn'],
                                  ['read', 'Read'],
                                  ['task', 'Task / Drill'],
                                  ['practicalExample', 'Practical example'],
                                ].map(([field, label]) => (
                                  <label key={field} className="block">
<span className="text-[11px] font-medium uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</span>
<input value={w[field]} disabled={saved} onChange={(e) => updateWeek(month.id, w.id, field, e.target.value)} className="mt-0.5 w-full rounded-lg border border-hairline bg-light-surface px-3 py-2 font-body text-body-sm text-charcoal outline-none focus:border-electric-indigo disabled:opacity-70 dark:border-dark-outline dark:bg-dark-surface dark:text-dark-on-surface break-words" />
{(w[`${field}Links`] || []).map((u, i) => {
  const isYouTube = /youtube\.com|youtu\.be/i.test(u)
  const linkKey = `${w.id}-${field}-link-${i}`
  const linkEditing = isEditing(linkKey)
  return (
  <div key={i} className="mt-1 space-y-1">
  <SmartLink url={u} title={u} source={u} kind={isYouTube ? 'video' : 'article'} mode={isYouTube ? 'embed' : 'preview'} compact />
  {!saved && (
    <div className="flex items-center gap-1">
      {linkEditing ? (
        <input
          value={u}
          onChange={(e) => updateManualLink(month.id, w.id, field, i, e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-hairline bg-light-surface px-2 py-1 text-[11px] outline-none focus:border-electric-indigo dark:border-dark-outline dark:bg-dark-surface dark:text-dark-on-surface"
          placeholder="https://..."
        />
      ) : (
        <span className="min-w-0 flex-1 truncate text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{u}</span>
      )}
      <button type="button" onClick={() => toggleEdit(linkKey)} className="inline-flex h-7 w-7 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-electric-indigo/10 hover:text-electric-indigo" title={linkEditing ? 'Done' : 'Edit link'} aria-label={linkEditing ? 'Done editing link' : 'Edit link'}>
        {linkEditing ? <Check className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
      </button>
      <button type="button" onClick={() => { removeManualLink(month.id, w.id, field, i); stopEdit(linkKey) }} className="inline-flex h-7 w-7 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600" title="Delete link" aria-label="Delete link">
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  )}
  </div>
  )
})}
{!saved && (
<div className="mt-1 flex items-center gap-1">
<input
  value={manualLinks[`${w.id}-${field}`] || ''}
  onChange={(e) => setManualLinks((prev) => ({ ...prev, [`${w.id}-${field}`]: e.target.value }))}
  placeholder="Paste a URL (e.g. YouTube or doc)"
  className="min-w-0 flex-1 rounded-md border border-hairline bg-light-surface px-2 py-1 text-[11px] outline-none focus:border-electric-indigo dark:border-dark-outline dark:bg-dark-surface dark:text-dark-on-surface"
/>
<button
  type="button"
  onClick={() => { addManualLink(month.id, w.id, field, manualLinks[`${w.id}-${field}`] || ''); setManualLinks((prev) => ({ ...prev, [`${w.id}-${field}`]: '' })) }}
  disabled={!((manualLinks[`${w.id}-${field}`] || '').trim())}
  className="shrink-0 rounded-md bg-electric-indigo/10 px-2 py-1 text-[11px] font-headline text-electric-indigo disabled:opacity-40"
>
Add link
</button>
</div>
)}
                                  </label>
                                ))}
                                {w.quiz && (
                                  <div key="weekQuiz" className="block">
<span className="text-[11px] font-medium uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">Weekly Quiz</span>
{(() => {
  const qKey = `wquiz-${w.id}`
  const on = isEditing(qKey)
  return (
    <>
      <div className="mt-0.5 flex items-center gap-2">
        {on ? (
          <input value={w.quiz.text || ''} disabled={saved} onChange={(e) => updateWeekQuiz(month.id, w.id, 'text', e.target.value)} className="w-full rounded-lg border border-hairline bg-light-surface px-3 py-2 font-body text-body-sm text-charcoal outline-none focus:border-electric-indigo disabled:opacity-70 dark:border-dark-outline dark:bg-dark-surface dark:text-dark-on-surface break-words" placeholder="Weekly quiz prompt / summary" />
        ) : (
          <p className="w-full px-1 py-2 font-body text-body-sm text-charcoal dark:text-dark-on-surface break-words">{w.quiz.text || <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Empty weekly quiz</span>}</p>
        )}
        {!saved && <button type="button" onClick={() => toggleEdit(qKey)} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-electric-indigo/10 hover:text-electric-indigo" title={on ? 'Done' : 'Edit'} aria-label={on ? 'Done editing weekly quiz' : 'Edit weekly quiz'}>{on ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}</button>}
        {!saved && <button type="button" onClick={() => { updateWeek(month.id, w.id, 'quiz', null); stopEdit(qKey) }} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600" title="Delete weekly quiz" aria-label="Delete weekly quiz"><Trash2 className="h-4 w-4" /></button>}
      </div>
      <div className="mt-2 space-y-2">
        {(w.quiz.questions || []).map((q, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input value={q} disabled={saved || !on} onChange={(e) => updateWeekQuiz(month.id, w.id, `questions.${idx}`, e.target.value)} className="w-full rounded-md border border-hairline bg-light-surface px-3 py-1.5 text-[12px] dark:border-dark-outline dark:bg-dark-surface break-words disabled:opacity-80" placeholder={`Weekly Question ${idx+1}`} />
            {!saved && on && <button type="button" onClick={() => removeWeekQuizEntry(month.id, w.id, 'questions', idx)} className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600" title="Delete question" aria-label="Delete weekly question"><X className="h-3.5 w-3.5" /></button>}
          </div>
        ))}
        {(w.quiz.answers || []).map((a, idx) => (
          <div key={`wqa-${idx}`} className="flex items-center gap-2">
            <input value={a} disabled={saved || !on} onChange={(e) => updateWeekQuiz(month.id, w.id, `answers.${idx}`, e.target.value)} className="w-full rounded-md border border-hairline bg-light-surface px-3 py-1.5 text-[12px] dark:border-dark-outline dark:bg-dark-surface break-words disabled:opacity-80" placeholder={`Weekly Answer ${idx+1}`} />
            {!saved && on && <button type="button" onClick={() => removeWeekQuizEntry(month.id, w.id, 'answers', idx)} className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600" title="Delete answer" aria-label="Delete weekly answer"><X className="h-3.5 w-3.5" /></button>}
          </div>
        ))}
        {!saved && on && (
          <div className="flex gap-2 mt-1">
            <button type="button" onClick={() => updateWeekQuiz(month.id, w.id, 'addQuestion')} className="text-[11px] text-electric-indigo">+ Question</button>
            <button type="button" onClick={() => updateWeekQuiz(month.id, w.id, 'addAnswer')} className="text-[11px] text-electric-indigo">+ Answer</button>
          </div>
        )}
      </div>
    </>
  )
})()}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Legacy flat tasks (back-compat) */}
                      {(!month.weeks || month.weeks.length === 0) && month.tasks?.length > 0 && (
                        <div className="mt-4">
                          <div className="flex items-center justify-between"><p className="font-headline text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">Tasks</p>{!saved && <button type="button" onClick={() => addItem(month.id, 'tasks')} className="inline-flex items-center gap-1 text-label-sm text-electric-indigo"><Plus className="h-3.5 w-3.5" />Add</button>}</div>
                          <div className="mt-2 space-y-2">
                            {month.tasks.map((item) => {
                              const key = `task-${item.id}`
                              const on = isEditing(key)
                              return (
                              <div key={item.id} className="flex items-center gap-2">
                                {on ? (
                                  <input value={item.text} disabled={saved} onChange={(e) => updateItem(month.id, 'tasks', item.id, e.target.value)} className="w-full rounded-lg border border-hairline bg-shell-surface px-3 py-2 font-body text-body-sm text-charcoal outline-none focus:border-electric-indigo disabled:opacity-70 dark:border-dark-outline dark:bg-dark-surface-variant dark:text-dark-on-surface" />
                                ) : (
                                  <p className="w-full rounded-lg border border-transparent px-3 py-2 font-body text-body-sm text-charcoal dark:text-dark-on-surface break-words">{item.text || <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Empty task</span>}</p>
                                )}
                                {!saved && <button type="button" onClick={() => toggleEdit(key)} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-electric-indigo/10 hover:text-electric-indigo" title={on ? 'Done' : 'Edit'} aria-label={on ? 'Done editing task' : 'Edit task'}>{on ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}</button>}
                                {!saved && <button type="button" onClick={() => { removeItem(month.id, 'tasks', item.id); stopEdit(key) }} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete task"><Trash2 className="h-4 w-4" /></button>}
                              </div>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* Quiz */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between"><p className="font-headline text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">Quiz</p>{!saved && <button type="button" onClick={() => addItem(month.id, 'quizzes')} className="inline-flex items-center gap-1 text-label-sm text-electric-indigo"><Plus className="h-3.5 w-3.5" />Add</button>}</div>
                        <div className="mt-2 space-y-3">
                          {month.quizzes.map((item) => {
                            const key = `quiz-${item.id}`
                            const on = isEditing(key)
                            return (
                            <div key={item.id} className="rounded-lg border border-hairline dark:border-dark-outline p-3">
                              <div className="flex items-center gap-2">
                                {on ? (
                                  <input value={item.text} disabled={saved} onChange={(e) => updateItem(month.id, 'quizzes', item.id, e.target.value)} className="w-full rounded-lg border border-hairline bg-shell-surface px-3 py-2 font-body text-body-sm text-charcoal outline-none focus:border-electric-indigo disabled:opacity-70 dark:border-dark-outline dark:bg-dark-surface-variant dark:text-dark-on-surface" placeholder="Quiz prompt / summary" />
                                ) : (
                                  <p className="w-full px-1 py-2 font-body text-body-sm text-charcoal dark:text-dark-on-surface break-words">{item.text || <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Empty quiz</span>}</p>
                                )}
                                {!saved && <button type="button" onClick={() => toggleEdit(key)} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-electric-indigo/10 hover:text-electric-indigo" title={on ? 'Done' : 'Edit'} aria-label={on ? 'Done editing quiz' : 'Edit quiz'}>{on ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}</button>}
                                {!saved && <button type="button" onClick={() => { removeItem(month.id, 'quizzes', item.id); stopEdit(key) }} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete quiz"><Trash2 className="h-4 w-4" /></button>}
                              </div>
                              <div className="mt-2 space-y-2">
                                {(item.questions || []).map((q, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <input value={q} disabled={saved || !on} onChange={(e) => updateQuizEntry(month.id, item.id, 'questions', idx, e.target.value)} className="w-full rounded-md border border-hairline bg-light-surface px-3 py-1.5 text-[12px] dark:border-dark-outline dark:bg-dark-surface break-words disabled:opacity-80" placeholder={`Question ${idx+1}`} />
                                    {!saved && on && <button type="button" onClick={() => removeQuizEntry(month.id, item.id, 'questions', idx)} className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600" title="Delete question" aria-label="Delete question"><X className="h-3.5 w-3.5" /></button>}
                                  </div>
                                ))}
                                {(item.answers || []).map((a, idx) => (
                                  <div key={`a-${idx}`} className="flex items-center gap-2">
                                    <input value={a} disabled={saved || !on} onChange={(e) => updateQuizEntry(month.id, item.id, 'answers', idx, e.target.value)} className="w-full rounded-md border border-hairline bg-light-surface px-3 py-1.5 text-[12px] dark:border-dark-outline dark:bg-dark-surface break-words disabled:opacity-80" placeholder={`Answer ${idx+1}`} />
                                    {!saved && on && <button type="button" onClick={() => removeQuizEntry(month.id, item.id, 'answers', idx)} className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600" title="Delete answer" aria-label="Delete answer"><X className="h-3.5 w-3.5" /></button>}
                                  </div>
                                ))}
                                {!saved && on && (
                                  <div className="flex gap-2">
                                    <button type="button" onClick={() => addQuizEntry(month.id, item.id, 'questions')} className="text-[11px] text-electric-indigo">+ Question</button>
                                    <button type="button" onClick={() => addQuizEntry(month.id, item.id, 'answers')} className="text-[11px] text-electric-indigo">+ Answer</button>
                                  </div>
                                )}
                              </div>
                            </div>
                            )
                          })}
                        </div>
                      </div>

                      {/* Climax */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between"><p className="font-headline text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">Monthly climax task</p>{!saved && <button type="button" onClick={() => addItem(month.id, 'projects')} className="inline-flex items-center gap-1 text-label-sm text-electric-indigo"><Plus className="h-3.5 w-3.5" />Add</button>}</div>
                        <div className="mt-2 space-y-2">
                          {month.projects.map((item) => {
                            const key = `project-${item.id}`
                            const on = isEditing(key)
                            return (
                            <div key={item.id} className="flex items-center gap-2">
                              {on ? (
                                <input value={item.text} disabled={saved} onChange={(e) => updateItem(month.id, 'projects', item.id, e.target.value)} className="w-full rounded-lg border border-hairline bg-shell-surface px-3 py-2 font-body text-body-sm text-charcoal outline-none focus:border-electric-indigo disabled:opacity-70 dark:border-dark-outline dark:bg-dark-surface-variant dark:text-dark-on-surface" />
                              ) : (
                                <p className="w-full rounded-lg border border-transparent px-3 py-2 font-body text-body-sm text-charcoal dark:text-dark-on-surface break-words">{item.text || <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Empty climax task</span>}</p>
                              )}
                              {!saved && <button type="button" onClick={() => toggleEdit(key)} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-electric-indigo/10 hover:text-electric-indigo" title={on ? 'Done' : 'Edit'} aria-label={on ? 'Done editing climax task' : 'Edit climax task'}>{on ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}</button>}
                              {!saved && <button type="button" onClick={() => { removeItem(month.id, 'projects', item.id); stopEdit(key) }} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete climax task"><Trash2 className="h-4 w-4" /></button>}
                            </div>
                            )
                          })}
                        </div>
                      </div>

                      {/* Reward */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between"><p className="font-headline text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">Reward (unlocked by climax)</p>{!saved && <button type="button" onClick={() => addItem(month.id, 'rewards')} className="inline-flex items-center gap-1 text-label-sm text-electric-indigo"><Plus className="h-3.5 w-3.5" />Add</button>}</div>
                        <div className="mt-2 space-y-2">
                          {(month.rewards || []).map((item) => {
                            const key = `reward-${item.id}`
                            const on = isEditing(key)
                            return (
                            <div key={item.id} className="flex items-center gap-2">
                              {on ? (
                                <input value={item.text} disabled={saved} onChange={(e) => updateItem(month.id, 'rewards', item.id, e.target.value)} className="w-full rounded-lg border border-hairline bg-shell-surface px-3 py-2 font-body text-body-sm text-charcoal outline-none focus:border-electric-indigo disabled:opacity-70 dark:border-dark-outline dark:bg-dark-surface-variant dark:text-dark-on-surface" />
                              ) : (
                                <p className="w-full rounded-lg border border-transparent px-3 py-2 font-body text-body-sm text-charcoal dark:text-dark-on-surface break-words">{item.text || <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Empty reward</span>}</p>
                              )}
                              {!saved && <button type="button" onClick={() => toggleEdit(key)} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-electric-indigo/10 hover:text-electric-indigo" title={on ? 'Done' : 'Edit'} aria-label={on ? 'Done editing reward' : 'Edit reward'}>{on ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}</button>}
                              {!saved && <button type="button" onClick={() => { removeItem(month.id, 'rewards', item.id); stopEdit(key) }} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete reward"><Trash2 className="h-4 w-4" /></button>}
                            </div>
                            )
                          })}
                          {(!month.rewards || month.rewards.length === 0) && <p className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">No reward set. Add one to track your monthly payoff.</p>}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </section>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-8">
            <div className="rounded-2xl bg-slate-navy p-5 text-white">
              <p className="font-headline text-lg">{saved ? 'Goal saved' : 'Ready to save'}</p>
              <p className="mt-1 text-label-sm text-white/70">{totals.months} months - {totals.weeks} weeks - {totals.quizzes} quizzes</p>
              <p className="mt-1 text-label-sm text-white/70">{totals.climaxes} climax tasks - {totals.rewards} rewards</p>
              {startLabel && <p className="mt-2 text-label-xs text-white/60">Starts {startLabel}</p>}
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-white/10 p-2.5 text-label-xs text-white/80">
                <Trophy className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>Rewards unlock when you complete the monthly climax task - used for live progress tracking.</span>
              </div>
            </div>

            <div className="rounded-2xl border border-hairline bg-light-surface p-4 dark:border-dark-outline dark:bg-dark-surface">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Goal privacy</p>
                  <p className="mt-1 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Choose now. This cannot be changed after the goal is created.</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-headline text-label-xs ${visibility === 'public' ? 'bg-mint-fill text-mint-text' : 'bg-shell-surface text-light-on-surface-variant dark:bg-dark-surface-variant dark:text-dark-on-surface-variant border border-hairline dark:border-dark-outline'}`}>
                  {visibility === 'public' ? <Globe className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  {visibility === 'public' ? 'Public' : 'Private'}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setVisibility('public')} disabled={saved} aria-pressed={visibility === 'public'} className={`rounded-xl border px-3 py-2 text-left transition ${visibility === 'public' ? 'border-electric-indigo bg-electric-indigo/5 text-electric-indigo' : 'border-hairline text-light-on-surface-variant dark:border-dark-outline dark:text-dark-on-surface-variant'} disabled:opacity-60`}>
                  <span className="flex items-center gap-1.5 font-headline text-label-sm"><Globe className="h-3.5 w-3.5" /> Public</span>
                  <span className="mt-1 block text-[11px] leading-4">Shown on Goal Wall.</span>
                </button>
                <button type="button" onClick={() => setVisibility('private')} disabled={saved} aria-pressed={visibility === 'private'} className={`rounded-xl border px-3 py-2 text-left transition ${visibility === 'private' ? 'border-electric-indigo bg-electric-indigo/5 text-electric-indigo' : 'border-hairline text-light-on-surface-variant dark:border-dark-outline dark:text-dark-on-surface-variant'} disabled:opacity-60`}>
                  <span className="flex items-center gap-1.5 font-headline text-label-sm"><Lock className="h-3.5 w-3.5" /> Private</span>
                  <span className="mt-1 block text-[11px] leading-4">Hidden from Goal Wall.</span>
                </button>
              </div>
              {saved && <p className="mt-2 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Privacy is locked because this goal was saved.</p>}
            </div>

            <Button variant="primary" onClick={saveGoal} disabled={saving || saved || !plan.length} className="w-full gap-2">
              {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : saved ? <><Check className="h-4 w-4" /> Goal saved</> : <><Save className="h-4 w-4" /> Save goal</>}
            </Button>
            <button
              type="button"
              onClick={() => { sessionStorage.clear(); window.location.reload() }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-hairline px-4 py-2.5 font-headline text-label-sm text-light-on-surface-variant transition hover:border-red-400 hover:text-red-600 disabled:opacity-60 dark:border-dark-outline dark:text-dark-on-surface-variant dark:hover:border-red-400 dark:hover:text-red-400"
              title="Clear all session data and reload to re-parse your AI answer"
            >
              <RefreshCw className="h-4 w-4" /> Clear & reload
            </button>
            {saved && <Link to="/wall" className="inline-flex items-center justify-center rounded-full px-4 py-2.5 font-headline text-label-sm text-electric-indigo hover:bg-electric-indigo/5">View Goal Wall</Link>}
          </aside>
        </div>
      </main>
    </div>
  )
}
