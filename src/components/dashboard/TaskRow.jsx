import { forwardRef } from 'react'
import { Progress } from '../ui'
import { Link2, MessageCircle, CalendarDays } from 'lucide-react'

const TaskRow = forwardRef(({
  title,
  time,
  duration,
  progress,
  links,
  comments,
  date,
  elevated = false,
  className = '',
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`grid grid-cols-12 items-center gap-gutter-xs rounded-md transition-all duration-[120ms] ease-[ease-out] ${
        elevated
          ? 'bg-light-surface dark:bg-dark-surface-variant border border-hairline dark:border-dark-outline px-gutter-sm py-1.5 shadow-[var(--shadow-elevated)]'
          : 'px-gutter-sm py-1 hover:bg-shell-surface dark:hover:bg-dark-surface-variant'
      } ${className}`}
      {...props}
    >
      <div className="col-span-4 min-w-0">
        <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface truncate">{title}</p>
        <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">{time}</p>
      </div>
      <div className="col-span-3 min-w-0">
        <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Duration</p>
        <p className="font-label text-body-sm text-charcoal dark:text-dark-on-surface tabular-nums whitespace-nowrap">{duration}</p>
      </div>
      <div className="col-span-2 flex items-center gap-gutter-xs">
        <Progress value={progress} max={100} size="md" showLabel className="w-full" />
      </div>
      <div className="col-span-3 flex items-center justify-end gap-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
        {links && (
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
            <Link2 size={12} strokeWidth={1.8} aria-hidden="true" />
            <span className="text-label-sm">{links}</span>
          </span>
        )}
        {comments && (
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
            <MessageCircle size={12} strokeWidth={1.8} aria-hidden="true" />
            <span className="text-label-sm">{comments}</span>
          </span>
        )}
        {date && (
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
            <CalendarDays size={12} strokeWidth={1.8} aria-hidden="true" />
            <span className="text-label-sm">{date}</span>
          </span>
        )}
      </div>
    </div>
  )
})

TaskRow.displayName = 'TaskRow'

export default TaskRow