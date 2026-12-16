import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Check, ChevronDown, CircleDot, Clock3, Flag, Gauge, Lightbulb, Rocket, Sparkles, Target, TrendingUp, Wand2, AlertCircle, Eye } from 'lucide-react'
import { Button } from '../components/ui'
import { Link, useNavigate } from 'react-router-dom'
import { 
  LEVELS, 
  TIMEFRAME_PRESETS, 
  TITLE_SUGGESTIONS, 
  VAGUE_PHRASES, 
  CATEGORIES, 
  TEMPLATES 
} from '../data/goals.unified'

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ CONSTANTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const SHORTCUTS = [
  { keys: ['Ctrl/Cmd', 'Enter'], action: 'Continue to step 2' },
  { keys: ['Esc'], action: 'Cancel and go back' },
]

const ICONS = { Target, Sparkles, Gauge, CircleDot, TrendingUp, Rocket }

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const spring = { type: 'spring', stiffness: 240, damping: 24 }
const DRAFT_KEY = 'goal-disturber-description'

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ HELPERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function isVague(title) {
  const t = title.toLowerCase().trim()
  return VAGUE_PHRASES.some((p) => t === p || t.endsWith(` ${p}`))
}
function estimateEndLabel(months, startMonth, startDay) {
  const end = new Date()
  const year = end.getFullYear()
  const baseMonth = typeof startMonth === 'number' ? startMonth : end.getMonth()
  const baseDay = typeof startDay === 'number' ? startDay : end.getDate()
  end.setFullYear(year, baseMonth, baseDay)
  end.setMonth(end.getMonth() + months)
  return end.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}
function daysInMonth(monthIndex) {
  return new Date(2024, monthIndex + 1, 0).getDate()
}
function buildPromptPreview(goalTitle, months, level, context = '', outcome = '') {
  const goal = goalTitle.trim() || 'your goal'
  return `Act as an expert career coach and mentor.

I want to become: ${goal}
Timeframe: ${months} months
My current level: ${level}
Starting point: ${context?.trim() || 'Not specified. Assume the conservative case for the stated level and pick mainstream beginner-friendly defaults for stack, tools, and session length.'}
Success looks like: ${outcome?.trim() || 'Not specified. Choose one concrete, publishable finish line that is realistic within the timeframe.'}

Create a ${months}-month step-by-step plan. For EACH month expand into a detailed weekly breakdown.

For EACH month use this EXACT structure:
MONTH X - Month Title
MONTH GOAL: One sentence outcome
WEEK 1 - Week Title
LEARN: Specific video lesson or course (name the creator/platform) with time estimate
READ: Specific article, documentation, or book chapter (name the source) with time estimate
TASK: Checkable practice task with time estimate showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim, e.g. B) ...>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 2 - Week Title
LEARN: Specific video lesson or course with time estimate
READ: Specific article, documentation, or book chapter with time estimate
TASK: Checkable practice task with time estimate showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim, e.g. B) ...>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 3 - Week Title
LEARN: Specific video lesson or course with time estimate
READ: Specific article, documentation, or book chapter with time estimate
TASK: Checkable practice task with time estimate showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim, e.g. B) ...>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 4 - Week Title
LEARN: Specific video lesson or course with time estimate
READ: Specific article, documentation, or book chapter with time estimate
TASK: Checkable practice task with time estimate showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim, e.g. B) ...>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
QUIZ: Monthly comprehension check, then exactly 5 lines QUIZ_Q1 to QUIZ_Q5, each one multiple-choice question with 4 options formatted: question A) option; B) option; C) option; D) option - followed by exactly 5 lines QUIZ_A1 to QUIZ_A5, each formatted: <letter>) <correct option text copied verbatim>. Put all QUIZ_Q lines first, then all QUIZ_A lines. Never put the answer inside a QUIZ_Q line. Multiple-choice only, no short-answer questions.
MONTHLY CLIMAX TASK: One larger real project combining all 4 weeks
REWARD: One tangible reward claimed only after the climax task

Rules: 4 WEEK blocks per month, each with 1 LEARN, 1 READ, 1 TASK, 1 PRACTICAL EXAMPLE, and 1 WEEKLY QUIZ (3 Q + 3 A). Exactly 1 monthly QUIZ, 1 MONTHLY CLIMAX TASK, 1 REWARD per month. Exactly 5 QUIZ_Q questions and 5 QUIZ_A answers per month, 4 options (A-D) each; put all QUIZ_Q lines first, then all QUIZ_A lines; never put the answer inside a QUIZ_Q line; copy the correct option verbatim on its QUIZ_A line; multiple-choice only, no short-answer questions. For each WEEKLY QUIZ put Q1-Q3 then A1-A3 (answers copied verbatim from options). Real named resources, checkable tasks, no markdown/bullets. Include a direct canonical URL in parentheses after each named LEARN/READ item only when you know it confidently (e.g. (https://youtube.com/watch?v=...)); never invent a URL or guess a video ID, and omit the URL rather than fabricate one. For every LEARN item name the exact lesson, section, chapter, or timestamp range for this week; for every READ item name the exact chapter or section (and page range for books/PDFs). Current year is 2026: prefer the most recent/up-to-date resources (published or updated 2024-2026) and avoid outdated videos; for fast-moving topics name the version/year and pick current official docs or recent reputable YouTube videos (include the year in the resource name when possible). Use an older resource only when it is still the canonical best source and no newer equivalent exists. Do not claim links were HTTP-checked; links are validated after the answer is pasted back. Start with "MONTH 1 -".`
}
function loadDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ SUBCOMPONENTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function StepIndicator({ step }) {
  const steps = ['Describe', 'Prompt', 'Preview']
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {steps.map((label, i) => {
        const num = i + 1
        const active = num === step
        const done = num < step
        return (
          <div key={label} className="flex flex-1 items-center gap-2 sm:gap-3">
            <div className={`flex items-center gap-2 ${active || done ? 'text-electric-indigo' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition ${
                active ? 'bg-electric-indigo text-white shadow-[0_4px_12px_-4px_rgba(91,75,255,.6)]'
                : done ? 'bg-electric-indigo/15 text-electric-indigo'
                : 'border border-hairline dark:border-dark-outline'
              }`}>
                {done ? <Check className="h-3 w-3" /> : num}
              </span>
              <span className="hidden font-headline text-label-sm sm:inline">{label}</span>
            </div>
            {i < steps.length - 1 && <div className={`h-px flex-1 ${done ? 'bg-electric-indigo/40' : 'bg-hairline dark:bg-dark-outline'}`} />}
          </div>
        )
      })}
    </div>
  )
}

function Field({ label, hint, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{label}</label>
        {hint && <span className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{hint}</span>}
      </div>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 text-label-xs text-red-600">
          <AlertCircle className="h-3 w-3" /> {error}
        </p>
      )}
    </div>
  )
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ MAIN PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
export default function DescribePage() {
  const draft = loadDraft()
  const navigate = useNavigate()
  const today = new Date()
  const [goalTitle, setGoalTitle] = useState(draft?.goalTitle ?? 'Become an AI Engineer')
  const [category, setCategory] = useState(draft?.category ?? 'Tech')
  const [duration, setDuration] = useState(draft?.duration ?? 6)
  const [level, setLevel] = useState(draft?.level ?? 'Beginner')
  const [startMonth, setStartMonth] = useState(
    typeof draft?.startMonth === 'number' ? draft.startMonth : today.getMonth()
  )
  const [startDay, setStartDay] = useState(
    typeof draft?.startDay === 'number' ? draft.startDay : today.getDate()
  )
  const [context, setContext] = useState(draft?.context ?? '')
  const [outcome, setOutcome] = useState(draft?.outcome ?? '')
  const [showPreview, setShowPreview] = useState(false)
  const [showAllSuggestions, setShowAllSuggestions] = useState(false)

  const maxDay = daysInMonth(startMonth)
  useEffect(() => {
    if (startDay > maxDay) setStartDay(maxDay)
  }, [startDay, maxDay])

  const startDateError = useMemo(() => {
    if (startMonth < 0 || startMonth > 11) return 'Choose a valid month'
    if (startDay < 1 || startDay > maxDay) return `Day must be between 1 and ${maxDay}`
    return null
  }, [startMonth, startDay, maxDay])

  const goalError = useMemo(() => {
    if (!goalTitle.trim()) return 'Give your goal a name'
    if (goalTitle.trim().length < 4) return 'A bit more detail helps the AI'
    if (isVague(goalTitle)) return `"${goalTitle.trim()}" is vague — what's the measurable finish line?`
    return null
  }, [goalTitle])

  const progress = useMemo(() => {
    let score = 0
    if (!goalError) score += 30
    if (category) score += 15
    if (duration) score += 15
    if (!startDateError) score += 10
    if (level) score += 10
    if (context.trim().length > 20) score += 10
    if (outcome.trim().length > 10) score += 10
    return score
  }, [goalError, category, duration, startDateError, level, context, outcome])

  // Persist draft
  useEffect(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ goalTitle, category, duration, level, startMonth, startDay, context, outcome }))
  }, [goalTitle, category, duration, level, startMonth, startDay, context, outcome])

  const applyTemplate = (t) => {
    setGoalTitle(t.title); setCategory(t.category); setDuration(t.duration)
    setLevel(t.level); setOutcome(t.outcome)
  }

  const continueToImport = useCallback(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ goalTitle: goalTitle.trim(), category, duration, level, startMonth, startDay, context, outcome }))
    navigate('/import')
  }, [goalTitle, category, duration, level, startMonth, startDay, context, outcome])

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !goalError && !startDateError) continueToImport()
      if (e.key === 'Escape') navigate('/account')
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [goalError, startDateError, continueToImport])

  const promptPreview = buildPromptPreview(goalTitle, duration, level, context, outcome)
  const endLabel = estimateEndLabel(duration, startMonth, startDay)
  const startLabel = `${MONTHS[startMonth]} ${startDay}`

  return (
    <div className="w-full text-charcoal dark:text-dark-on-surface font-body">
      <main className="mx-auto w-full max-w-6xl">

        {/* â”€â”€â”€ Header â”€â”€â”€ */}
        <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Goals</span><span>/</span><span className="text-electric-indigo">Create</span>
          </div>
          <h1 className="font-headline text-2xl font-semibold lg:text-3xl">What would you like to accomplish?</h1>
          <p className="mt-2 max-w-2xl text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Define the outcome once. We'’ll turn it into a focused monthly plan.
          </p>
        </motion.header>

        {/* â”€â”€â”€ Steps + Progress â”€â”€â”€ */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }} className="mb-8 flex items-center gap-6">
          <div className="flex-1"><StepIndicator step={1} /></div>
          <div className="hidden items-center gap-2 sm:flex">
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Plan strength</span>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
              <motion.div animate={{ width: `${progress}%` }} transition={spring} className="h-full rounded-full bg-gradient-to-r from-electric-indigo to-electric-indigo/70" />
            </div>
            <span className="w-8 font-headline text-label-sm">{progress}%</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* â”€â”€â”€ Main form â”€â”€â”€ */}
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-8">

            {/* Goal title */}
            <div className="rounded-2xl border border-hairline bg-light-surface p-5 lg:p-6 dark:border-dark-outline dark:bg-dark-surface">
              <Field label="I want to…" hint="Be specific — this becomes your north star" error={goalError}>
                <input
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="e.g. Become an AI Engineer"
                  className={`w-full rounded-xl border bg-shell-surface px-4 py-3 font-headline text-lg outline-none transition focus:ring-4 dark:bg-dark-surface-variant ${
                    goalError
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10'
                      : 'border-hairline focus:border-electric-indigo focus:ring-electric-indigo/10 dark:border-dark-outline'
                  }`}
                />
              </Field>

              {/* Suggestions */}
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-label-xs font-medium uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">Try one</span>
                  <button onClick={() => setShowAllSuggestions((v) => !v)} className="flex items-center gap-1 text-label-xs text-electric-indigo hover:underline">
                    {showAllSuggestions ? 'Less' : 'More'} <ChevronDown className={`h-3 w-3 transition ${showAllSuggestions ? 'rotate-180' : ''}`} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(showAllSuggestions ? TITLE_SUGGESTIONS : TITLE_SUGGESTIONS.slice(0, 3)).map((s) => (
                    <button key={s} onClick={() => setGoalTitle(s)} className="rounded-full border border-hairline bg-light-surface px-3 py-1.5 text-label-sm transition hover:border-electric-indigo hover:text-electric-indigo dark:border-dark-outline dark:bg-dark-surface">
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div className="mt-5">
                <Field label="Category">
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((c) => (
                      <button key={c} onClick={() => setCategory(c)} className={`rounded-lg border px-3 py-1.5 text-label-sm transition ${
                        category === c
                          ? 'border-electric-indigo bg-electric-indigo text-white'
                          : 'border-hairline bg-transparent hover:border-electric-indigo dark:border-dark-outline'
                      }`}>{c}</button>
                    ))}
                  </div>
                </Field>
              </div>
            </div>

            {/* Timeframe + Level */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-hairline bg-light-surface p-5 dark:border-dark-outline dark:bg-dark-surface">
                <div className="mb-3 flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-electric-indigo" />
                  <h2 className="font-headline text-title-md">Timeframe</h2>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {TIMEFRAME_PRESETS.map((m) => (
                    <button key={m} onClick={() => setDuration(m)} className={`rounded-lg border py-2.5 transition ${
                      duration === m ? 'border-electric-indigo bg-electric-indigo text-white' : 'border-hairline hover:border-electric-indigo dark:border-dark-outline'
                    }`}>
                      <span className="block font-headline text-lg leading-none">{m}</span>
                      <span className="text-label-xs opacity-70">mo</span>
                    </button>
                  ))}
                </div>

                <div className="mt-4 border-t border-hairline pt-4 dark:border-dark-outline">
                  <Field label="Start date" hint="Day and month">
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={startMonth}
                        onChange={(e) => setStartMonth(Number(e.target.value))}
                        className="w-full rounded-xl border border-hairline bg-shell-surface px-3 py-2.5 text-body-md outline-none transition focus:border-electric-indigo focus:ring-4 focus:ring-electric-indigo/10 dark:border-dark-outline dark:bg-dark-surface-variant"
                        aria-label="Start month"
                      >
                        {MONTHS.map((name, i) => (
                          <option key={name} value={i}>{name}</option>
                        ))}
                      </select>
                      <select
                        value={startDay}
                        onChange={(e) => setStartDay(Number(e.target.value))}
                        className="w-full rounded-xl border border-hairline bg-shell-surface px-3 py-2.5 text-body-md outline-none transition focus:border-electric-indigo focus:ring-4 focus:ring-electric-indigo/10 dark:border-dark-outline dark:bg-dark-surface-variant"
                        aria-label="Start day"
                      >
                        {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </Field>
                  {startDateError && (
                    <p className="mt-2 flex items-center gap-1.5 text-label-xs text-red-600">
                      <AlertCircle className="h-3 w-3" /> {startDateError}
                    </p>
                  )}
                  <p className="mt-2 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Starts <span className="font-medium text-charcoal dark:text-dark-on-surface">{startLabel}</span>
                    {' · '}Ends <span className="font-medium text-charcoal dark:text-dark-on-surface">{endLabel}</span>
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-hairline bg-light-surface p-5 dark:border-dark-outline dark:bg-dark-surface">
                <div className="mb-3 flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-electric-indigo" />
                  <h2 className="font-headline text-title-md">Your level</h2>
                </div>
                <div className="flex flex-col gap-1.5">
                  {LEVELS.map(({ id, icon, desc }) => {
                    const Icon = ICONS[icon] || CircleDot
                    return (
                    <button key={id} onClick={() => setLevel(id)} className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition ${
                      level === id ? 'border-electric-indigo bg-electric-indigo/5' : 'border-hairline hover:border-electric-indigo dark:border-dark-outline'
                    }`}>
                      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${level === id ? 'text-electric-indigo' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`} />
                      <div className="min-w-0">
                        <div className="font-headline text-label-sm">{id}</div>
                        <div className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{desc}</div>
                      </div>
                    </button>
                  )})}
                </div>
              </div>
            </div>

            {/* Starting point + Outcome */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Field label="Where you're starting" hint="Optional">
                <textarea rows={3} value={context} onChange={(e) => setContext(e.target.value)} placeholder="e.g. I know basic Python loops and functions. I have 45 min on weekday mornings." className="resize-none rounded-xl border border-hairline bg-shell-surface px-3 py-2.5 text-body-md outline-none transition focus:border-electric-indigo focus:ring-4 focus:ring-electric-indigo/10 dark:border-dark-outline dark:bg-dark-surface-variant" />
              </Field>
              <Field label="What success looks like" hint="Optional">
                <textarea rows={3} value={outcome} onChange={(e) => setOutcome(e.target.value)} placeholder="e.g. Build and deploy 3 real AI projects" className="resize-none rounded-xl border border-hairline bg-shell-surface px-3 py-2.5 text-body-md outline-none transition focus:border-electric-indigo focus:ring-4 focus:ring-electric-indigo/10 dark:border-dark-outline dark:bg-dark-surface-variant" />
              </Field>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse items-stretch gap-3 border-t border-hairline pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-dark-outline">
              <Link to="/account" className="rounded-full px-5 py-2.5 text-center font-headline text-label-sm text-light-on-surface-variant hover:bg-black/5 dark:text-dark-on-surface-variant dark:hover:bg-white/5">Cancel</Link>
              <div className="flex items-center gap-3">
                <button onClick={() => setShowPreview((v) => !v)} className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-label-sm text-light-on-surface-variant hover:bg-black/5 dark:text-dark-on-surface-variant dark:hover:bg-white/5">
                  <Eye className="h-4 w-4" /> {showPreview ? 'Hide' : 'Preview'} prompt
                </button>
                <Button variant="primary" onClick={continueToImport} disabled={!!goalError || !!startDateError} className="gap-2 px-5 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed">
                  Generate plan <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Prompt preview (collapsible) */}
            <AnimatePresence>
              {showPreview && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="rounded-2xl bg-slate-navy p-4 text-white">
                    <div className="mb-2 flex items-center gap-2 text-label-xs uppercase tracking-wide text-white/60">
                      <Wand2 className="h-3 w-3" /> Prompt preview
                    </div>
                    <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-white/85">{promptPreview}</pre>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>

          {/* â”€â”€â”€ Sidebar â”€â”€â”€ */}
          <aside className="flex flex-col gap-5">
            {/* Live summary card */}
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="overflow-hidden rounded-2xl bg-slate-navy text-white">
              <div className="relative p-5">
                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-electric-indigo/40 blur-3xl" />
                <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-label-xs">
                  <Sparkles className="h-3 w-3" /> Your plan
                </span>
                <h2 className="relative mt-3 font-headline text-lg leading-tight">{goalTitle || 'Untitled goal'}</h2>
                <p className="relative mt-1 text-label-sm text-white/70">{category} · {duration} months · {level}</p>
              </div>
                            <div className="grid grid-cols-4 border-t border-white/10">
                <div className="p-3 text-center"><span className="block font-headline text-title-md">{duration}</span><span className="text-label-xs text-white/60">Months</span></div>
                <div className="border-l border-white/10 p-3 text-center"><span className="block font-headline text-title-md">4</span><span className="text-label-xs text-white/60">Weeks/mo</span></div>
                <div className="border-l border-white/10 p-3 text-center"><span className="block font-headline text-title-md">1</span><span className="text-label-xs text-white/60">Climax/mo</span></div>
                <div className="border-l border-white/10 p-3 text-center"><span className="block font-headline text-title-md">1</span><span className="text-label-xs text-white/60">Reward/mo</span></div>
              </div>
              <div className="border-t border-white/10 px-5 py-3">
                <p className="text-label-xs text-white/60">Start date</p>
                <p className="mt-0.5 font-headline text-label-sm text-white">{startLabel}</p>
              </div>
            </motion.div>

            {/* Templates */}
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 }} className="rounded-2xl border border-hairline bg-light-surface p-4 dark:border-dark-outline dark:bg-dark-surface">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-headline text-title-md">Quick starts</h3>
                  <p className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Proven templates</p>
                </div>
                <Sparkles className="h-4 w-4 text-electric-indigo" />
              </div>
              <div className="flex flex-col gap-1.5">
                {TEMPLATES.map((t) => {
                  const Icon = ICONS[t.icon] || Target
                  const active = goalTitle === t.title
                  return (
                    <button key={t.title} onClick={() => applyTemplate(t)} className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-left transition ${
                      active ? 'border-electric-indigo bg-electric-indigo/5' : 'border-hairline hover:border-electric-indigo dark:border-dark-outline'
                    }`}>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-electric-indigo/10 text-electric-indigo"><Icon className="h-4 w-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-headline text-label-sm">{t.title}</span>
                        <span className="block text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{t.duration} mo · {t.level}</span>
                      </span>
                      {active && <Check className="h-4 w-4 shrink-0 text-electric-indigo" />}
                    </button>
                  )
                })}
              </div>
            </motion.div>

            {/* Tip */}
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 }} className="flex items-start gap-2.5 rounded-2xl border border-electric-indigo/20 bg-electric-indigo/5 p-4">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-electric-indigo" />
              <div>
                <h3 className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Make it measurable</h3>
                <p className="mt-0.5 text-label-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">A clear finish line helps the AI create better tasks and checkpoints.</p>
              </div>
            </motion.div>

            {/* Shortcuts */}
            <div className="hidden rounded-2xl border border-hairline bg-light-surface p-4 lg:block dark:border-dark-outline dark:bg-dark-surface">
              <h3 className="mb-2 font-headline text-label-sm">Shortcuts</h3>
              <div className="flex flex-col gap-1.5">
                {SHORTCUTS.map((s) => (
                  <div key={s.action} className="flex items-center justify-between text-label-xs">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">{s.action}</span>
                    <span className="flex gap-1">
                      {s.keys.map((k) => (
                        <kbd key={k} className="rounded border border-hairline bg-shell-surface px-1.5 py-0.5 font-mono text-[10px] dark:border-dark-outline dark:bg-dark-surface-variant">{k}</kbd>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}

