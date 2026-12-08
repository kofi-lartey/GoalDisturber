import { Target, CheckCircle2, Circle } from 'lucide-react'

export function QuizCard({ quiz, done, onToggle }) {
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
      <div className="mt-3 rounded-lg bg-shell-surface dark:bg-dark-surface-variant px-3 py-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">Pass criteria</p>
        <p className="mt-0.5 text-label-sm text-charcoal dark:text-dark-on-surface">{quiz.pass}</p>
      </div>
      <button
        type="button"
        onClick={onToggle}
        className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 font-headline text-label-sm transition ${done ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-200' : 'bg-amber-500 text-white hover:bg-amber-600'}`}
        aria-pressed={done}
      >
        {done ? <><CheckCircle2 className="h-4 w-4" /> Passed (undo)</> : <><Circle className="h-4 w-4" /> Mark quiz as passed</>}
      </button>
    </div>
  )
}
