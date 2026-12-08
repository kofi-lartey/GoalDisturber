import { forwardRef } from 'react'

const Progress = forwardRef(({ value = 0, max = 100, size = 'md', showLabel = true, className = '', ...props }, ref) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  const sizes = {
    sm: 'h-1',
    md: 'h-1.5',
    lg: 'h-2',
  }

  return (
    <div ref={ref} className={`flex items-center gap-gutter-xs ${className}`} {...props}>
      <div className="flex-1" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label="Progress">
        <div className={`${sizes[size]} rounded-full bg-soft-lavender overflow-hidden`}>
          <div
            className="h-full rounded-full bg-electric-indigo transition-all duration-500 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
      {showLabel && (
        <span className="font-headline text-body-sm text-charcoal dark:text-dark-on-surface tabular-nums whitespace-nowrap">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  )
})

Progress.displayName = 'Progress'

export default Progress