import { forwardRef } from 'react'
import { Bell, Flag, MoreVertical } from 'lucide-react'

const TimeSlot = forwardRef(({
  time,
  icon: IconComponent = Bell,
  iconBg = 'shell-surface',
  title,
  subtitle,
  onMenuClick,
  className = '',
  ...props
}, ref) => {
  const iconBgs = {
    'shell-surface': 'bg-shell-surface dark:bg-dark-surface-variant border border-hairline dark:border-dark-outline text-charcoal dark:text-dark-on-surface',
    'electric-indigo': 'bg-electric-indigo text-light-on-primary',
    'slate-navy': 'bg-slate-navy text-light-on-secondary',
  }

  const Icon = IconComponent || Bell

  return (
    <div ref={ref} className={`flex flex-col gap-0.5 ${className}`} {...props}>
      <div className="flex items-center gap-gutter-sm">
        <span className="font-body text-label-sm text-charcoal dark:text-dark-on-surface tabular-nums whitespace-nowrap">{time}</span>
        <span className="flex-1 h-0 border-b border-dotted border-dashed-border" aria-hidden="true" />
      </div>
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <span className={`w-7 h-7 rounded ${iconBgs[iconBg] || iconBgs['shell-surface']} flex items-center justify-center shrink-0`}>
            <Icon size={16} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface truncate">{title}</p>
            <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">{subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label={`${title} options`}
          onClick={onMenuClick}
          className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface transition-colors duration-[120ms] ease-[ease-out]"
        >
          <MoreVertical size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
})

TimeSlot.displayName = 'TimeSlot'

export default TimeSlot