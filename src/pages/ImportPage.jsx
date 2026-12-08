import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '../components/ui'
import {
  Copy, Check, ChevronLeft, Sparkles, FileText, BookOpenCheck,
  Wand2, AlertCircle, Info, Loader2, Zap, ClipboardPaste, RefreshCw,
  ExternalLink, Eye, Keyboard, Rocket, CircleDot, ListChecks, Target,
  Trophy, Layers, Clock, ArrowRight, CheckCircle2, ChevronRight,
} from 'lucide-react'

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ CONSTANTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const PROMPT_VARIANTS = {
  career: {
    label: 'Career',
    icon: Rocket,
    build: (goal, months, level) => `Act as an expert career coach and mentor.

I want to become: ${goal}
Timeframe: ${months} months
My current level: ${level}

Create a ${months}-month step-by-step plan.

For EACH month (1 to ${months}), use this EXACT format â€” nothing else:

MONTH 1 - Month Title
TASK: Specific concrete task with time estimate
TASK: Specific concrete task with time estimate
TASK: Specific concrete task with time estimate
QUIZ: One test that proves I learned it
PROJECT: One real project I can publish

Rules:
- Beginner to advanced, in order
- Tasks must be checkable (done / not done)
- No vague advice
- Exactly 3 TASKs, 1 QUIZ, 1 PROJECT per month
- Number months sequentially from 1 to ${months}
- Use EXACT labels MONTH, TASK, QUIZ, PROJECT â€” no markdown, no bold, no bullets
- Start immediately with "MONTH 1 -". No preamble.`,
  },
  skill: {
    label: 'Skill',
    icon: Target,
    build: (goal, months, level) => `You are a senior technical mentor.

Skill I want to master: ${goal}
Timeframe: ${months} months
My current level: ${level}

Design a ${months}-month mastery plan.

For EACH month, output strictly:

MONTH 1 - Month Title
TASK: Concrete practice task with time box
TASK: Concrete practice task with time box
TASK: Concrete practice task with time box
QUIZ: A self-check that proves understanding
PROJECT: A small shippable artifact

Rules:
- Progressive difficulty, never skipping fundamentals
- Every task must be doable in one sitting
- Exactly 3 TASK lines, 1 QUIZ line, 1 PROJECT line per month
- Output raw lines only â€” no headers, no markdown, no bullet points
- Begin output with "MONTH 1 -"`,
  },
  habit: {
    label: 'Habit',
    icon: Trophy,
    build: (goal, months, level) => `You are an experienced endurance coach.

My goal: ${goal}
Timeframe: ${months} months
Current fitness level: ${level}

Build a ${months}-month progressive training plan.

For EACH month, use this EXACT structure:

MONTH 1 - Month Title
TASK: Specific workout or drill with duration
TASK: Specific workout or drill with duration
TASK: Specific workout or drill with duration
QUIZ: A self-assessment to confirm progress
PROJECT: A milestone run, event, or test

Rules:
- Safe progression, avoid injury
- Every task must be measurable
- 3 TASKs, 1 QUIZ, 1 PROJECT per month
- No markdown, no bold, no bullets
- Start with "MONTH 1 -"`,
  },
}

const FORMAT_EXAMPLE = `MONTH 1 - Python & Math Foundations
TASK: Install Python 3.11 and set up a virtual environment (45m)
TASK: Practice NumPy array slicing with 10 exercises (60m)
TASK: Write 5 clean functions with type hints (45m)
QUIZ: Explain lists vs tuples vs sets in writing
PROJECT: Build a CLI Expense Tracker that saves to JSON

MONTH 2 - Data Pipelines & APIs
TASK: Build a REST API with FastAPI (90m)
TASK: Consume a public API and normalize the data (60m)
TASK: Add error handling + tests to your API (75m)
QUIZ: Trace a request from route â†’ handler â†’ response
PROJECT: Deploy your FastAPI app to a free host`

const PROMPT_RULES = [
  { icon: Layers, text: 'Uses exact labels: MONTH, TASK, QUIZ, PROJECT â€” nothing else.' },
  { icon: Zap, text: '3 TASKs Â· 1 QUIZ Â· 1 PROJECT for each month, in order.' },
  { icon: Info, text: 'No markdown, no bold, no bullets â€” plain lines only.' },
  { icon: CircleDot, text: 'Month numbers must be sequential, starting at 1.' },
  { icon: ListChecks, text: 'Every task must be doable and checkable â€” no vague advice.' },
  { icon: Clock, text: 'Include a rough time estimate for each task.' },
]

const SHORTCUTS = [
  { keys: ['âŒ˜', 'â†µ'], action: 'Parse plan' },
  { keys: ['âŒ˜', 'â‡§', 'C'], action: 'Copy prompt' },
  { keys: ['âŒ˜', 'L'], action: 'Load example' },
  { keys: ['Esc'], action: 'Clear textarea' },
]

const AI_LINKS = [
  { name: 'ChatGPT', href: 'https://chatgpt.com' },
  { name: 'Claude', href: 'https://claude.ai' },
  { name: 'Gemini', href: 'https://gemini.google.com' },
]

const spring = { type: 'spring', stiffness: 240, damping: 24 }

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ PARSER HELPERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const LABELS = ['MONTH', 'TASK', 'QUIZ', 'PROJECT']

function analyzePlan(text) {
  const lines = text.split('\n')
  const counts = { MONTH: 0, TASK: 0, QUIZ: 0, PROJECT: 0 }
  for (const raw of lines) {
    const line = raw.trim()
    for (const label of LABELS) {
      if (line.toUpperCase().startsWith(label)) { counts[label]++; break }
    }
  }
  const months = counts.MONTH
  const complete = months > 0 && counts.TASK >= months * 3 && counts.QUIZ >= months && counts.PROJECT >= months
  return {
    counts, months, complete,
    charCount: text.length,
    lineCount: lines.filter((l) => l.trim()).length,
    canParse: text.length >= 50 && months > 0,
    progress: months > 0 ? Math.min(100, Math.round((counts.TASK + counts.QUIZ + counts.PROJECT) / (months * 5) * 100)) : 0,
  }
}

function parsePreview(text) {
  const months = []
  let current = null
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const mMonth = line.match(/^MONTH\s+(\d+)\s*[-â€“â€”:]\s*(.+)$/i)
    if (mMonth) {
      current = { monthNumber: +mMonth[1], title: mMonth[2], tasks: [], quizzes: [], projects: [] }
      months.push(current)
      continue
    }
    if (!current) continue
    const mTask = line.match(/^TASK\s*[:-]\s*(.+)$/i)
    const mQuiz = line.match(/^QUIZ\s*[:-]\s*(.+)$/i)
    const mProj = line.match(/^PROJECT\s*[:-]\s*(.+)$/i)
    if (mTask) current.tasks.push(mTask[1])
    else if (mQuiz) current.quizzes.push(mQuiz[1])
    else if (mProj) current.projects.push(mProj[1])
  }
  return months
}

function loadDraft() {
  try {
    const raw = sessionStorage.getItem('goal-disturber-description')
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ SUBCOMPONENTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function StepIndicator() {
  const steps = ['Describe', 'Prompt', 'Preview']
  const current = 2
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {steps.map((label, i) => {
        const num = i + 1
        const active = num === current
        const done = num < current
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

function StatusChip({ stats }) {
  if (!stats.canParse) return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-label-xs font-medium text-amber-700">
      <Info className="h-3 w-3" /> Add a MONTH line to continue
    </span>
  )
  if (stats.complete) return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-label-xs font-medium text-emerald-700">
      <CheckCircle2 className="h-3 w-3" /> Ready to parse
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-label-xs font-medium text-amber-700">
      <AlertCircle className="h-3 w-3" /> Incomplete â€” parse anyway?
    </span>
  )
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ MAIN PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
export default function ImportPage() {
  const draft = loadDraft()
  const goalTitle = draft?.goalTitle ?? 'Become an AI Engineer'
  const months = draft?.duration ?? 6
  const level = draft?.level ?? 'Beginner'
  const category = draft?.category ?? 'Tech'
  const startMonth = typeof draft?.startMonth === 'number' ? draft.startMonth : null
  const startDay = typeof draft?.startDay === 'number' ? draft.startDay : null
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const startLabel = startMonth !== null && startDay !== null ? `${MONTHS[startMonth]} ${startDay}` : null

  const [variant, setVariant] = useState('career')
  const [aiAnswer, setAiAnswer] = useState('')
  const [copied, setCopied] = useState(false)
  const [isParsing, setIsParsing] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const textareaRef = useRef(null)

  const promptText = useMemo(
    () => PROMPT_VARIANTS[variant].build(goalTitle, months, level),
    [variant, goalTitle, months, level]
  )
  const stats = useMemo(() => analyzePlan(aiAnswer), [aiAnswer])
  const preview = useMemo(() => parsePreview(aiAnswer), [aiAnswer])

  const copyPrompt = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(promptText)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {}
  }, [promptText])

  const loadExample = useCallback(() => {
    setAiAnswer(FORMAT_EXAMPLE)
    requestAnimationFrame(() => textareaRef.current?.focus())
  }, [])

  const clearAnswer = () => {
    setAiAnswer('')
    requestAnimationFrame(() => textareaRef.current?.focus())
  }

  const handleParse = useCallback(async () => {
    if (!stats.canParse || isParsing) return
    setIsParsing(true)
    sessionStorage.setItem('goal-disturber-ai-answer', aiAnswer)
    await new Promise((r) => setTimeout(r, 350))
    window.location.hash = '#parse'
    setIsParsing(false)
  }, [stats.canParse, isParsing, aiAnswer])

  useEffect(() => {
    const onKey = (e) => {
      const meta = e.metaKey || e.ctrlKey
      if (meta && e.key === 'Enter') { e.preventDefault(); handleParse() }
      if (meta && e.shiftKey && e.key.toLowerCase() === 'c') { e.preventDefault(); copyPrompt() }
      if (meta && e.key.toLowerCase() === 'l') { e.preventDefault(); loadExample() }
      if (e.key === 'Escape' && document.activeElement === textareaRef.current) clearAnswer()
      if (e.key === '?' && e.shiftKey) setShowShortcuts((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [copyPrompt, handleParse, loadExample])

  return (
    <div className="min-h-screen w-full bg-[#f5f6fb] dark:bg-dark-surface-variant text-charcoal dark:text-dark-on-surface font-body antialiased">
      <main className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12">

        {/* â”€â”€â”€ Header â”€â”€â”€ */}
        <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Goals</span><span>/</span><span className="text-electric-indigo">New goal</span>
          </div>
          <h1 className="font-headline text-2xl font-semibold lg:text-3xl">Copy the AI prompt, paste the result</h1>
          <p className="mt-2 max-w-2xl text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Send the structured prompt to any AI. Paste its monthly breakdown below â€” we'll parse it into your plan.
          </p>
        </motion.header>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }} className="mb-8">
          <StepIndicator />
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">

          {/* â”€â”€â”€ Workspace â”€â”€â”€ */}
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">

            {/* Prompt block */}
            <div className="overflow-hidden rounded-2xl border border-hairline bg-light-surface dark:border-dark-outline dark:bg-dark-surface">
              {/* Variant tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 dark:border-dark-outline">
                <div className="flex items-center gap-2">
                  <Wand2 className="h-4 w-4 text-electric-indigo" />
                  <span className="font-headline text-label-sm">Prompt style</span>
                </div>
                <div role="tablist" className="flex items-center gap-1 rounded-full bg-shell-surface p-1 dark:bg-dark-surface-variant">
                  {Object.entries(PROMPT_VARIANTS).map(([key, v]) => {
                    const active = variant === key
                    const Icon = v.icon
                    return (
                      <button
                        key={key} role="tab" aria-selected={active}
                        onClick={() => setVariant(key)}
                        className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-label-xs font-headline transition ${
                          active ? 'text-white' : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {active && <motion.span layoutId="variant-pill" className="absolute inset-0 rounded-full bg-electric-indigo" transition={spring} />}
                        <Icon className="relative h-3 w-3" />
                        <span className="relative">{v.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Prompt code */}
              <div className="relative bg-slate-navy">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
                  <span className="text-label-xs uppercase tracking-wider text-white/60">
                    {PROMPT_VARIANTS[variant].label} Â· {months} months Â· {level}
                  </span>
                  <button onClick={copyPrompt} className="inline-flex items-center gap-1.5 rounded-full bg-electric-indigo px-3 py-1 text-label-xs font-headline text-white transition hover:bg-electric-indigo-hover">
                    {copied ? <><Check className="h-3 w-3" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
                  </button>
                </div>
                <div className="max-h-[280px] overflow-auto p-4">
                  <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-white/85">{promptText}</pre>
                </div>
              </div>

              {/* AI links */}
              <div className="flex flex-wrap items-center gap-2 border-t border-hairline px-4 py-3 dark:border-dark-outline">
                <span className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Open in:</span>
                {AI_LINKS.map((ai) => (
                  <a key={ai.name} href={ai.href} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-hairline px-2.5 py-1 text-label-xs transition hover:border-electric-indigo hover:text-electric-indigo dark:border-dark-outline">
                    {ai.name} <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                  </a>
                ))}
              </div>
            </div>

            {/* Paste answer */}
            <div className="rounded-2xl border border-hairline bg-light-surface dark:border-dark-outline dark:bg-dark-surface">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
                <div className="flex items-center gap-2">
                  <ClipboardPaste className="h-4 w-4 text-electric-indigo" />
                  <label htmlFor="ai-answer" className="font-headline text-label-sm">Paste the AI's answer</label>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={loadExample} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-xs font-headline text-electric-indigo hover:bg-electric-indigo/10">
                    <Wand2 className="h-3 w-3" /> Load example
                  </button>
                  {aiAnswer && (
                    <button onClick={clearAnswer} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-xs font-headline text-light-on-surface-variant hover:bg-black/5 dark:text-dark-on-surface-variant dark:hover:bg-white/5">
                      <RefreshCw className="h-3 w-3" /> Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="p-4 pt-3">
                <div className="relative rounded-lg border-[1.5px] border-dashed border-hairline bg-shell-surface transition focus-within:border-electric-indigo focus-within:ring-4 focus-within:ring-electric-indigo/10 dark:border-dark-outline dark:bg-dark-surface-variant">
                  <textarea
                    id="ai-answer"
                    ref={textareaRef}
                    value={aiAnswer}
                    onChange={(e) => setAiAnswer(e.target.value)}
                    spellCheck={false}
                    rows={10}
                    placeholder={'MONTH 1 - Foundations\nTASK: ...\nTASK: ...\nTASK: ...\nQUIZ: ...\nPROJECT: ...\n\nMONTH 2 - ...'}
                    className="h-full w-full resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-charcoal outline-none placeholder:text-light-on-surface-variant/60 dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant/60"
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <kbd className="rounded bg-black/5 px-1.5 py-0.5 font-mono dark:bg-white/10">âŒ˜â†µ</kbd>
                    <span>parse</span>
                    <span>Â·</span>
                    <kbd className="rounded bg-black/5 px-1.5 py-0.5 font-mono dark:bg-white/10">Esc</kbd>
                    <span>clear</span>
                  </p>
                  <span className="font-mono text-label-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {stats.charCount.toLocaleString()} chars Â· {stats.lineCount} lines
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse items-stretch gap-3 border-t border-hairline pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-dark-outline">
              <Button variant="secondary" onClick={() => { window.location.hash = '#describe' }} className="gap-1.5">
                <ChevronLeft className="h-4 w-4" /> Back
              </Button>
              <div className="flex items-center gap-3">
                <StatusChip stats={stats} />
                <Button variant="primary" onClick={handleParse} disabled={!stats.canParse || isParsing} className="min-w-[140px] gap-1.5 disabled:cursor-not-allowed disabled:opacity-50">
                  {isParsing ? <><Loader2 className="h-4 w-4 animate-spin" /> Parsingâ€¦</> : <>Parse <ArrowRight className="h-4 w-4" /></>}
                </Button>
              </div>
            </div>
          </motion.section>

          {/* â”€â”€â”€ Sidebar â”€â”€â”€ */}
          <aside className="flex flex-col gap-5">

            {/* Live summary */}
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="overflow-hidden rounded-2xl bg-slate-navy text-white">
              <div className="relative p-5">
                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-electric-indigo/40 blur-3xl" />
                <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-label-xs">
                  <Sparkles className="h-3 w-3" /> Your plan
                </span>
                <h2 className="relative mt-3 font-headline text-lg leading-tight">{goalTitle}</h2>
                <p className="relative mt-1 text-label-sm text-white/70">{category} Â· {months} months Â· {level}</p>
                {startLabel && <p className="relative mt-1 text-label-xs text-white/60">Starts {startLabel}</p>}
              </div>
              <div className="grid grid-cols-2 border-t border-white/10">
                <div className="p-3 text-center">
                  <span className="block font-headline text-title-md tabular-nums">{stats.months}</span>
                  <span className="text-label-xs text-white/60">Months detected</span>
                </div>
                <div className="border-l border-white/10 p-3 text-center">
                  <span className="block font-headline text-title-md tabular-nums">{stats.counts.TASK}</span>
                  <span className="text-label-xs text-white/60">Tasks detected</span>
                </div>
              </div>
              <div className="px-5 pb-5">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div animate={{ width: `${stats.progress}%` }} transition={spring} className="h-full rounded-full bg-electric-indigo" />
                </div>
                <p className="mt-2 text-label-xs text-white/60">{stats.progress}% of expected structure</p>
              </div>
            </motion.div>

            {/* Format rules */}
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 }} className="rounded-2xl border border-hairline bg-light-surface p-5 dark:border-dark-outline dark:bg-dark-surface">
              <div className="mb-3 flex items-center gap-2">
                <Info className="h-4 w-4 text-amber-500" />
                <h3 className="font-headline text-label-sm">Format rules</h3>
              </div>
              <ul className="flex flex-col gap-2">
                {PROMPT_RULES.map((rule) => (
                  <li key={rule.text} className="flex items-start gap-2 text-label-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <rule.icon className="mt-0.5 h-3 w-3 shrink-0 text-electric-indigo" />
                    <span>{rule.text}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Preview link */}
            {preview.length > 0 && (
              <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 }} className="rounded-2xl border border-hairline bg-light-surface p-5 dark:border-dark-outline dark:bg-dark-surface">
                <div className="mb-2 flex items-center gap-2">
                  <Eye className="h-4 w-4 text-electric-indigo" />
                  <h3 className="font-headline text-label-sm">Detected months</h3>
                </div>
                <ul className="flex flex-col gap-1.5">
                  {preview.map((m) => (
                    <li key={m.monthNumber} className="flex items-center gap-2 text-label-xs">
                      <span className="rounded-full bg-electric-indigo/10 px-2 py-0.5 font-headline text-electric-indigo">M{m.monthNumber}</span>
                      <span className="truncate">{m.title}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* Shortcuts */}
            <div className="hidden rounded-2xl border border-hairline bg-light-surface p-5 lg:block dark:border-dark-outline dark:bg-dark-surface">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-headline text-label-sm">Shortcuts</h3>
                <button onClick={() => setShowShortcuts(true)} className="text-label-xs text-electric-indigo hover:underline">?</button>
              </div>
              <ul className="flex flex-col gap-1.5">
                {SHORTCUTS.map((s) => (
                  <li key={s.action} className="flex items-center justify-between text-label-xs">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">{s.action}</span>
                    <span className="flex gap-0.5">
                      {s.keys.map((k) => (
                        <kbd key={k} className="rounded border border-hairline bg-shell-surface px-1.5 py-0.5 font-mono text-[10px] dark:border-dark-outline dark:bg-dark-surface-variant">{k}</kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>

      {/* Shortcuts modal */}
      <AnimatePresence>
        {showShortcuts && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
            onClick={() => setShowShortcuts(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.94, opacity: 0 }}
              transition={spring}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-light-surface p-6 shadow-2xl dark:bg-dark-surface"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-headline text-title-md">Keyboard shortcuts</h3>
                <button onClick={() => setShowShortcuts(false)} className="rounded-md p-1.5 hover:bg-black/5 dark:hover:bg-white/5" aria-label="Close">Ã—</button>
              </div>
              <ul className="flex flex-col gap-2">
                {SHORTCUTS.map((s) => (
                  <li key={s.action} className="flex items-center justify-between text-label-sm">
                    <span>{s.action}</span>
                    <span className="flex gap-1">
                      {s.keys.map((k) => (
                        <kbd key={k} className="rounded border border-hairline bg-shell-surface px-2 py-1 font-mono text-label-xs dark:border-dark-outline dark:bg-dark-surface-variant">{k}</kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}



