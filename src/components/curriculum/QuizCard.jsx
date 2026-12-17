import { useState } from 'react'
import { Target, CheckCircle2, Circle, Check, X, RotateCcw, Send } from 'lucide-react'
import { normalizeQuizQuestions } from '../../utils/quiz'

const PASS_RATIO = 0.8

function quizSignature(questions = []) {
  const raw = JSON.stringify((questions || []).map((q) => ({ q: q?.question || '', o: q?.options || [], a: q?.answer || '' })))
  let h = 0
  for (let i = 0; i < raw.length; i++) h = ((h << 5) - h + raw.charCodeAt(i)) | 0
  return String(h >>> 0)
}

function storageKey(quizId, questions = []) {
  return `goal-disturber-quiz:${quizId || 'unknown'}:${quizSignature(questions)}`
}

function loadSaved(quizId, questions = []) {
  if (typeof window === 'undefined' || !quizId) return null
  try {
    const raw = window.localStorage.getItem(storageKey(quizId, questions))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return {
      selected: parsed.selected && typeof parsed.selected === 'object' ? parsed.selected : {},
      graded: !!parsed.graded,
    }
  } catch {
    return null
  }
}

function saveSaved(quizId, questions = [], value) {
  if (typeof window === 'undefined' || !quizId) return
  try { window.localStorage.setItem(storageKey(quizId, questions), JSON.stringify(value)) } catch {}
}

export function QuizCard({ quiz, done, onToggle }) {
  const questions = normalizeQuizQuestions(quiz?.questions || [], quiz?.answers || [])
  const hasQuestions = questions.length > 0
  const hasAnswers = questions.some((q) => q.answer)
  const quizKey = `${quiz?.id || 'quiz'}:${quizSignature(questions)}`
  const [selected, setSelected] = useState(() => loadSaved(quiz?.id, questions)?.selected || {})
  const [graded, setGraded] = useState(() => loadSaved(quiz?.id, questions)?.graded || false)
  const [revealed, setRevealed] = useState(false)
  const [autoPassedFor, setAutoPassedFor] = useState(null)
  const [prevQuizKey, setPrevQuizKey] = useState(quizKey)

  if (quizKey !== prevQuizKey) {
    setPrevQuizKey(quizKey)
    const saved = loadSaved(quiz?.id, questions)
    setSelected(saved?.selected || {})
    setGraded(saved?.graded || false)
    setRevealed(false)
    setAutoPassedFor(null)
  }

  const answeredCount = questions.filter((q, i) => selected[i] != null && selected[i] !== '').length
  const allAnswered = hasQuestions && answeredCount === questions.length
  const hasOptions = questions.some((q) => Array.isArray(q.options) && q.options.length > 0)
  const canSelect = hasQuestions && hasOptions
  const score = questions.reduce((n, q, i) => n + (q.answer && selected[i] === q.answer ? 1 : 0), 0)
  const passed = hasAnswers
    ? (hasQuestions && questions.length > 0 && score / questions.length >= PASS_RATIO)
    : (hasQuestions && allAnswered)

  const recordSelection = (questionIndex, option) => {
    if (graded) return
    setSelected((prev) => {
      const next = { ...prev, [questionIndex]: option }
      saveSaved(quiz?.id, questions, { selected: next, graded: false, updatedAt: new Date().toISOString() })
      return next
    })
  }

  const handleGrade = () => {
    const nextGraded = true
    setGraded(nextGraded)
    saveSaved(quiz?.id, questions, { selected, graded: nextGraded, score, total: questions.length, passed, updatedAt: new Date().toISOString() })
    if (passed && !done && autoPassedFor !== quiz?.id) {
      setAutoPassedFor(quiz?.id)
      onToggle()
    }
  }

  const handleRetake = () => {
    const next = {}
    setSelected(next)
    setGraded(false)
    saveSaved(quiz?.id, questions, { selected: next, graded: false, updatedAt: new Date().toISOString() })
  }

  return (
    <div className={`rounded-2xl border p-4 sm:p-5 ${done ? 'border-amber-300 bg-amber-50/60 dark:border-amber-500/40 dark:bg-amber-500/10' : 'border-hairline bg-light-surface dark:border-dark-outline dark:bg-dark-surface'}`}>
      <div className="flex items-start gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${done ? 'bg-amber-400 text-white' : 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300'}`}>
          <Target className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-headline text-label-xs uppercase tracking-wider text-amber-600 dark:text-amber-300">Quiz / self-check</p>
          <p className="mt-0.5 font-headline text-title-sm text-charcoal dark:text-dark-on-surface">{quiz.title}</p>
        </div>
      </div>
      <p className="mt-3 text-label-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">{quiz.prompt}</p>

      {hasQuestions && canSelect && (
        <div className="mt-3 space-y-4">
          {questions.map((q, i) => {
            const isCorrect = graded && hasAnswers && q.answer && selected[i] === q.answer
            const isWrong = graded && hasAnswers && q.answer && selected[i] != null && selected[i] !== q.answer
            return (
              <div key={i} className={`rounded-lg border p-3 ${graded && hasAnswers ? (isCorrect ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-500/40 dark:bg-emerald-500/10' : isWrong ? 'border-red-300 bg-red-50/60 dark:border-red-500/40 dark:bg-red-500/10' : 'border-hairline dark:border-dark-outline') : 'border-amber-200/70 bg-white/70 dark:border-amber-500/20 dark:bg-dark-surface-variant/40'}`}>
                <p className="flex items-start gap-2 text-label-sm font-medium text-charcoal dark:text-dark-on-surface">
                  <span className="flex-1">{i + 1}. {q.question}</span>
                  {graded && hasAnswers && q.answer && (isCorrect
                    ? <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-headline text-emerald-700 dark:text-emerald-300"><Check className="h-3.5 w-3.5" /> Correct</span>
                    : <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-headline text-red-600 dark:text-red-300"><X className="h-3.5 w-3.5" /> Incorrect</span>)}
                </p>
                {Array.isArray(q.options) && q.options.length > 0 ? (
                  <div className="mt-2 space-y-1.5">
                    {q.options.map((opt) => {
                      const isSelected = selected[i] === opt
                      const isAnswer = graded && hasAnswers && opt === q.answer
                      return (
                        <label key={opt} className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[12px] transition ${isAnswer ? 'bg-emerald-100 font-medium text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200' : isWrong && isSelected ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-200' : isSelected ? 'bg-amber-100/80 text-charcoal dark:bg-amber-500/20 dark:text-dark-on-surface' : 'text-light-on-surface-variant hover:bg-black/5 dark:text-dark-on-surface-variant dark:hover:bg-white/5'} ${graded ? 'cursor-default' : ''}`}>
                          <input
                            type="radio"
                            name={`quiz-${quiz?.id || 'quiz'}-${i}`}
                            value={opt}
                            checked={isSelected}
                            disabled={graded}
                            onChange={() => recordSelection(i, opt)}
                            className="h-3.5 w-3.5 shrink-0 accent-amber-500"
                          />
                          <span>{opt}</span>
                        </label>
                      )
                    })}
                  </div>
                ) : (
                  <p className="mt-1 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">No options were provided for this question.</p>
                )}
                {graded && hasAnswers && q.answer && <p className="mt-2 text-[11px] text-emerald-700 dark:text-emerald-300">Answer: {q.answer}</p>}
              </div>
            )
          })}

          {!graded ? (
            <button
              type="button"
              onClick={handleGrade}
              disabled={!allAnswered}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-4 py-2.5 font-headline text-label-sm text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> {hasAnswers ? `Grade my answers (${answeredCount}/${questions.length})` : `Submit answers (${answeredCount}/${questions.length})`}
            </button>
          ) : (
            <div className={`rounded-lg px-3 py-2.5 text-center ${hasAnswers ? (passed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200' : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-200') : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'}`}>
              <p className="font-headline text-label-sm">{hasAnswers ? `Score: ${score}/${questions.length} (${Math.round((score / questions.length) * 100)}%) — ${passed ? 'Passed' : 'Not passed yet'}` : `Responses recorded (${answeredCount}/${questions.length}).`}</p>
              {!hasAnswers && <p className="mt-1 text-[11px]">No answer key was saved for this quiz, so auto-grading is unavailable.</p>}
              <button type="button" onClick={handleRetake} className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-headline hover:underline"><RotateCcw className="h-3 w-3" /> Retake quiz</button>
            </div>
          )}
        </div>
      )}

      {hasQuestions && !canSelect && (
        <div className="mt-3 space-y-3 rounded-lg border border-amber-200/70 bg-white/70 p-3 dark:border-amber-500/20 dark:bg-dark-surface-variant/40">
          {questions.map((q, i) => (
            <div key={i}>
              <p className="text-label-sm font-medium text-charcoal dark:text-dark-on-surface">{i + 1}. {q.question}</p>
              {Array.isArray(q.options) && q.options.length > 0 && (
                <ul className="mt-1 space-y-1 pl-1">
                  {q.options.map((opt) => (
                    <li key={opt} className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{opt}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <button type="button" onClick={() => setRevealed((v) => !v)} className="text-[11px] font-headline text-electric-indigo hover:underline">
            {revealed ? 'Hide answers' : 'Reveal answers'}
          </button>
          {revealed && questions.some((q) => q.answer) && (
            <div className="space-y-1">
              {questions.map((q, i) => q.answer ? <p key={i} className="text-[11px] text-emerald-700 dark:text-emerald-300">{i + 1}. Answer: {q.answer}</p> : null)}
            </div>
          )}
        </div>
      )}

      <div className="mt-3 rounded-lg bg-shell-surface dark:bg-dark-surface-variant px-3 py-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">Pass criteria</p>
        <p className="mt-0.5 text-label-sm text-charcoal dark:text-dark-on-surface">{quiz.pass}</p>
      </div>
      {!canSelect && (
        <button
          type="button"
          onClick={onToggle}
          className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 font-headline text-label-sm transition ${done ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-200' : 'bg-amber-500 text-white hover:bg-amber-600'}`}
          aria-pressed={done}
        >
          {done ? <><CheckCircle2 className="h-4 w-4" /> Passed (undo)</> : <><Circle className="h-4 w-4" /> Mark quiz as passed</>}
        </button>
      )}
    </div>
  )
}
