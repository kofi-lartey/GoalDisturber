import { forwardRef } from 'react'
import { ProgressRing } from '../ui'

export const CompactProgressRing = forwardRef(
  ({ value, label, sub, color = 'electric-indigo', onActionClick, actionLabel, className = '' }, ref) => {
    return (
      <div ref={ref} className={`bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-lg p-3 shadow-[var(--shadow-card)] flex flex-col gap-2 ${className}`}>
        <ProgressRing value={value} label={label} sub={sub} color={color} size="sm" />
        {onActionClick && actionLabel && (
          <button
            type="button"
            onClick={onActionClick}
            className="w-full px-2 py-1 rounded-full bg-electric-indigo hover:bg-electric-indigo-hover text-light-on-primary font-label text-label-xs transition-colors duration-120 ease-out"
          >
            {actionLabel}
          </button>
        )}
      </div>
    )
  }
)

CompactProgressRing.displayName = 'CompactProgressRing'