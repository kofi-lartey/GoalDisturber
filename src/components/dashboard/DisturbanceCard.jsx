import { forwardRef } from 'react'
import { AlertTriangle, CalendarDays, Clock3, Edit3, Trash2 } from 'lucide-react'

const DisturbanceCard = forwardRef(({
  title,
  subtitle,
  date,
  time,
  onEdit,
  onDelete,
  className = '',
  ...props
}, ref) => {
  return (
    <div ref={ref} className={`flex w-full items-stretch gap-2 ${className}`} {...props}>
      <div className="relative flex min-h-16 min-w-0 flex-1 items-center justify-between gap-2 rounded-lg bg-slate-navy dark:bg-dark-primary-container p-2 text-light-on-secondary dark:text-dark-on-primary-container shadow-[var(--shadow-card-hover)]">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 dark:bg-dark-surface/50 text-white dark:text-dark-on-surface">
              <AlertTriangle size={18} aria-hidden="true" />
            </span>
            <span className="font-headline text-title-md text-light-on-secondary dark:text-dark-on-primary-container">{title}</span>
          </div>

          <p className="truncate font-body text-label-sm text-dark-secondary dark:text-dark-on-surface-variant">{subtitle}</p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-dark-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={13} aria-hidden="true" />
              <span className="text-label-sm">{date}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock3 size={13} aria-hidden="true" />
              <span className="text-label-sm">{time}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-col justify-center gap-1.5">
        <button
          type="button"
          aria-label="Delete disturbance"
          onClick={onDelete}
          className="flex h-7 w-7 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:bg-blush-fill hover:text-blush-text dark:text-dark-on-surface-variant"
        >
          <Trash2 size={17} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Edit disturbance"
          onClick={onEdit}
          className="flex h-7 w-7 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:bg-soft-lavender hover:text-electric-indigo-hover dark:text-dark-on-surface-variant"
        >
          <Edit3 size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
})

DisturbanceCard.displayName = 'DisturbanceCard'

export default DisturbanceCard