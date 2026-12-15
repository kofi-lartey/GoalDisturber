import { forwardRef } from 'react'
import { Button, IconButton } from '../ui'
import { Edit2, Eye, MessageSquare } from 'lucide-react'

export const CompactSpotlightCard = forwardRef(
  ({ name, role, imageUrl, onEdit, onViewGoal, onOpenWall, className = '' }, ref) => {
    return (
      <article ref={ref} className={`bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-lg p-4 shadow-[var(--shadow-card)] flex flex-col gap-3 ${className}`}>
        <header className="flex items-center justify-between gap-2">
          <h3 className="font-headline text-headline-sm text-charcoal dark:text-dark-on-surface">Wall spotlight</h3>
          <IconButton icon={Edit2} size="sm" ariaLabel="Edit spotlight" onClick={onEdit} />
        </header>

        <div className="flex items-center gap-2">
          {imageUrl ? (
            <img src={imageUrl} alt={name || 'Profile'} className="h-6 w-6 rounded-full object-cover shrink-0" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-electric-indigo shrink-0" aria-hidden="true" />
          )}
          <p className="font-body text-body-sm text-charcoal dark:text-dark-on-surface truncate">{name} · {role}</p>
        </div>

        <footer className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onViewGoal}>
            <Eye className="w-4 h-4" aria-hidden="true" />
            View goal
          </Button>
          <Button variant="primary" size="sm" onClick={onOpenWall}>
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            Open Wall
          </Button>
        </footer>
      </article>
    )
  }
)

CompactSpotlightCard.displayName = 'CompactSpotlightCard'