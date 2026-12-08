import { forwardRef } from 'react'
import { Progress, Icon } from './index'
import { Link2, MessageSquare, Calendar } from 'lucide-react'

const CompactTaskRow = forwardRef(
  ({ title, time, progress, links, comments, date, elevated = false, className = '' }, ref) => {
    return (
      <div
        ref={ref}
        className={`grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 px-3 py-2 rounded-md transition-all duration-120 ease-out ${
          elevated
            ? 'bg-light-surface dark:bg-dark-surface-variant border border-hairline dark:border-dark-outline shadow-[var(--shadow-elevated)]'
            : 'hover:bg-shell-surface dark:hover:bg-dark-surface-variant'
        } ${className}`}
      >
        <div className="min-w-0">
          <p className="font-headline text-title-sm text-charcoal dark:text-dark-on-surface truncate">{title}</p>
          <p className="font-body text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{time}</p>
        </div>
        <div className="w-24">
          <Progress value={progress} max={100} size="sm" showLabel className="w-full" />
        </div>
        <div className="flex items-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {links && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Link2 className="w-3 h-3" aria-hidden="true" />
              <span className="text-label-xs">{links}</span>
            </span>
          )}
          {comments && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <MessageSquare className="w-3 h-3" aria-hidden="true" />
              <span className="text-label-xs">{comments}</span>
            </span>
          )}
          {date && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Calendar className="w-3 h-3" aria-hidden="true" />
              <span className="text-label-xs">{date}</span>
            </span>
          )}
        </div>
      </div>
    )
  }
)

CompactTaskRow.displayName = 'CompactTaskRow'

export { CompactTaskRow }
export default CompactTaskRow