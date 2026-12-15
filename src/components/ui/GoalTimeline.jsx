import { CalendarDays, CalendarRange } from 'lucide-react'

function TimelineTile({ icon: Icon, label, current, total }) {
  const pct = total ? Math.round(((current - 1) / total) * 100) : 0
  return (
    <div className="flex items-center gap-1.5 rounded-md border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant px-1.5 py-1.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-soft-lavender dark:bg-dark-primary-container text-electric-indigo dark:text-dark-primary" aria-hidden="true">
        <Icon size={14} strokeWidth={1.9} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-1">
          <span className="font-headline text-[9px] font-medium uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</span>
          <span className="font-headline text-label-xs font-semibold tabular-nums text-charcoal dark:text-dark-on-surface">
            {current}
            {total ? <span className="font-normal text-light-on-surface-variant dark:text-dark-on-surface-variant">/{total}</span> : null}
          </span>
        </div>
        {total ? (
          <div
            role="progressbar"
            aria-label={`${label}: ${current} of ${total}`}
            aria-valuenow={current}
            aria-valuemin={0}
            aria-valuemax={total}
            className="mt-1 h-[3px] overflow-hidden rounded-full bg-soft-lavender dark:bg-dark-outline"
          >
            <div className="h-full rounded-full bg-electric-indigo transition-all duration-500 ease-out" style={{ width: `${pct}%` }} />
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default function GoalTimeline({ timeline, className = '' }) {
  const { currentMonth, totalMonths, currentWeek, totalWeeks } = timeline
  return (
    <div className={`grid grid-cols-2 gap-1.5 ${className}`} role="group" aria-label={`Current timeline: month ${currentMonth}${totalMonths ? ` of ${totalMonths}` : ''}, week ${currentWeek}${totalWeeks ? ` of ${totalWeeks}` : ''}`}>
      <TimelineTile icon={CalendarRange} label="Month" current={currentMonth} total={totalMonths} />
      <TimelineTile icon={CalendarDays} label="Week" current={currentWeek} total={totalWeeks} />
    </div>
  )
}
