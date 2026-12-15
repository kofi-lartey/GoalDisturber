import { forwardRef } from 'react'
import { Button } from '../ui'
import { Edit3 } from 'lucide-react'

const WallSpotlightCard = forwardRef(({
  name,
  role,
  imageUrl,
  onEdit,
  onViewGoal,
  onOpenWall,
  className = '',
  ...props
}, ref) => {
  return (
    <article ref={ref} className={`bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-lg p-gutter-lg shadow-[var(--shadow-card)] flex flex-col justify-between gap-gutter-md ${className}`} {...props}>
      <header className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Wall spotlight</h2>
        <Button variant="ghost" size="sm" icon={Edit3} iconPosition="left" onClick={onEdit}>
          Edit
        </Button>
      </header>

      <div className="flex items-center gap-gutter-sm">
        {imageUrl ? (
          <img src={imageUrl} alt={name || 'Profile'} className="h-8 w-8 rounded-full object-cover shrink-0" />
        ) : (
          <span className="w-2.5 h-2.5 rounded-full bg-electric-indigo shrink-0" aria-hidden="true" />
        )}
        <p className="font-body text-body-md text-charcoal dark:text-dark-on-surface truncate">{name} · {role}</p>
      </div>

      <footer className="flex items-center gap-gutter-sm">
        <Button variant="secondary" size="sm" onClick={onViewGoal}>
          View goal
        </Button>
        <Button variant="primary" size="sm" onClick={onOpenWall}>
          Open Wall
        </Button>
      </footer>
    </article>
  )
})

WallSpotlightCard.displayName = 'WallSpotlightCard'

export default WallSpotlightCard