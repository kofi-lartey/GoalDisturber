import { forwardRef } from 'react'
import { Badge, Button, IconButton } from '../ui'
import { Plus, MoreHorizontal, Target, Flag } from 'lucide-react'

export const CompactFocusCard = forwardRef(
  ({ role, month, title, status = 'In progress', priority = 'High', assignee, assigneeInitial, onEdit, onAddTask, onMenuClick, className = '' }, ref) => {
    return (
      <article ref={ref} className={`bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-lg p-4 shadow-[var(--shadow-card)] flex flex-col gap-3 ${className}`}>
        <header className="flex items-center justify-between gap-2">
          <h3 className="font-headline text-headline-sm text-charcoal dark:text-dark-on-surface">This Month Focus</h3>
          <IconButton icon={MoreHorizontal} size="sm" ariaLabel="Task options" onClick={onMenuClick} />
        </header>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="bg-electric-indigo/10 text-electric-indigo-hover dark:text-dark-primary">{role}</Badge>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Month {month}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{assignee}</span>
              <span className="w-5 h-5 rounded-full bg-slate-navy dark:bg-dark-primary text-light-on-secondary dark:text-dark-on-primary inline-flex items-center justify-center font-label text-label-xs">{assigneeInitial}</span>
            </div>
          </div>

          <h4 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{title}</h4>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-mint-fill text-mint-text font-label text-label-xs">
              <Target className="w-2.5 h-2.5" aria-hidden="true" />
              {status}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blush-fill text-blush-text font-label text-label-xs">
              <Flag className="w-2.5 h-2.5" aria-hidden="true" />
              {priority}
            </span>
          </div>
        </div>

        <footer>
          <Button variant="primary" size="sm" onClick={onAddTask}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add task
          </Button>
        </footer>
      </article>
    )
  }
)

CompactFocusCard.displayName = 'CompactFocusCard'