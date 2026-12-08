import { forwardRef } from 'react'
import { MoreHorizontal, MessageCircle } from 'lucide-react'

const CheckInCard = forwardRef(({
  title,
  source,
  message,
  onMenuClick,
  className = '',
  ...props
}, ref) => {
  return (
    <div ref={ref} className={`bg-shell-surface dark:bg-dark-surface-variant border border-hairline dark:border-dark-outline rounded-md p-2 flex flex-col gap-1 ${className}`} {...props}>
      <div className="flex items-center justify-between gap-gutter-sm">
        <span className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{title}</span>
        <button
          type="button"
          aria-label="More options"
          onClick={onMenuClick}
          className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface transition-colors duration-[120ms] ease-[ease-out]"
        >
          <MoreHorizontal size={24} aria-hidden="true" />
        </button>
      </div>
      <div className="flex items-center gap-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <MessageCircle size={16} className="text-electric-indigo-hover dark:text-dark-primary" aria-hidden="true" />
        <span className="font-body text-label-sm">{source}</span>
      </div>
      <div className="px-2.5 py-1 rounded bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline">
        <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">{message}</p>
      </div>
    </div>
  )
})

CheckInCard.displayName = 'CheckInCard'

export default CheckInCard