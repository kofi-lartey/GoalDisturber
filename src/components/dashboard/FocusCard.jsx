import { forwardRef } from 'react'
import { Badge, Button } from '../ui'
import { MoreHorizontal, Edit3, PlusCircle } from 'lucide-react'

const FocusCard = forwardRef(({
  role,
  month,
  title,
  status = 'In progress',
  priority = 'High',
  assignee,
  assigneeInitial,
  onEdit,
  onAddTask,
  onMenuClick,
  className = '',
  ...props
}, ref) => {
  return (
    <article ref={ref} className={`bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-lg p-2.5 shadow-[var(--shadow-card)] flex flex-col justify-between gap-2 ${className}`} {...props}>
      <header className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">This Month Focus</h2>
        <Button variant="ghost" size="sm" icon={Edit3} iconPosition="left" onClick={onEdit} aria-label="Edit focus" />
      </header>

      <div className="border border-hairline dark:border-dark-outline rounded-md p-2.5 flex flex-col gap-2 bg-light-surface dark:bg-dark-surface">
        <div className="flex items-center justify-between gap-gutter-sm">
          <p className="font-label text-body-sm">
            <span className="text-electric-indigo-hover dark:text-dark-primary font-headline">{role}</span>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant"> | Month {month}</span>
          </p>
          <button
            type="button"
            aria-label="Task options"
            onClick={onMenuClick}
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface transition-colors duration-[120ms] ease-[ease-out]"
          >
            <MoreHorizontal size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <h3 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">{title}</h3>

        <div className="flex items-center justify-between gap-gutter-sm pt-1">
          <div className="flex items-center gap-gutter-sm">
            <Badge variant="success">{status}</Badge>
            <Badge variant="error">{priority}</Badge>
          </div>

           <div className="flex items-center gap-gutter-xs">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{assignee}</span>
            <span className="w-6 h-6 rounded-full bg-slate-navy dark:bg-dark-primary text-light-on-secondary dark:text-dark-on-primary inline-flex items-center justify-center font-label text-label-sm" aria-hidden="true">{assigneeInitial}</span>
          </div>
        </div>
      </div>

      <footer>
        <Button variant="primary" icon={PlusCircle} iconPosition="left" onClick={onAddTask} className="w-full py-2" aria-label="Add task">
          Add task
        </Button>
      </footer>
    </article>
  )
})

FocusCard.displayName = 'FocusCard'

export default FocusCard