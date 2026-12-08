import { Hammer, CheckCircle2, Circle } from 'lucide-react'

export function ClimaxTaskCard({ climax, done, onToggle }) {
  return (
    <div className={`rounded-2xl border p-4 sm:p-5 ${done ? 'border-fuchsia-300 bg-fuchsia-50/60 dark:border-fuchsia-500/40 dark:bg-fuchsia-500/10' : 'border-fuchsia-200 bg-light-surface dark:border-fuchsia-500/30 dark:bg-dark-surface'}`}>
      <div className="flex items-start gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${done ? 'bg-fuchsia-500 text-white' : 'bg-fuchsia-100 text-fuchsia-600 dark:bg-fuchsia-500/20 dark:text-fuchsia-300'}`}>
          <Hammer className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-headline text-label-xs uppercase tracking-wider text-fuchsia-600 dark:text-fuchsia-300">Monthly climax task</p>
          <p className="mt-0.5 font-headline text-title-sm sm:text-title-md text-charcoal dark:text-dark-on-surface">{climax.title}</p>
        </div>
      </div>
      <ul className="mt-3 space-y-1.5">
        {(climax.deliverables || []).map((d, i) => (
          <li key={i} className="flex items-start gap-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-fuchsia-400" />
            <span>{d}</span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onToggle}
        className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 font-headline text-label-sm transition ${done ? 'bg-fuchsia-100 text-fuchsia-700 hover:bg-fuchsia-200 dark:bg-fuchsia-500/20 dark:text-fuchsia-200' : 'bg-fuchsia-600 text-white hover:bg-fuchsia-700'}`}
        aria-pressed={done}
      >
        {done ? <><CheckCircle2 className="h-4 w-4" /> Climax completed (undo)</> : <><Circle className="h-4 w-4" /> Mark climax as complete</>}
      </button>
      <p className="mt-2 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Completing this unlocks your monthly reward.</p>
    </div>
  )
}
