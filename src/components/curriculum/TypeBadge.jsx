const MAP = {
  learn:  { label: 'LEARN', cls: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300' },
  read:   { label: 'READ',  cls: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300' },
  task:   { label: 'TASK',  cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' },
  quiz:   { label: 'QUIZ',  cls: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
  climax: { label: 'CLIMAX',cls: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/10 dark:text-fuchsia-300' },
}
export function TypeBadge({ type }) {
  const m = MAP[type] || MAP.task
  return <span className={`inline-flex shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${m.cls}`}>{m.label}</span>
}
