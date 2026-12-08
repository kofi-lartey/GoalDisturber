import { forwardRef } from 'react'
import { IconButton } from '../ui'
import { Calendar, Clock, Edit2, Trash2 } from 'lucide-react'

export const CompactDisturbanceCard = forwardRef(
  ({ title, subtitle, date, time, onEdit, onDelete, className = '' }, ref) => {
    return (
      <div ref={ref} className={`flex items-start gap-3 ${className}`}>
        <div className="flex-1 bg-slate-navy text-light-on-secondary rounded-md p-3 shadow-[var(--shadow-card-hover)] flex items-start justify-between gap-2">
          <div className="min-w-0 flex flex-col gap-1">
            <h4 className="font-headline text-title-sm text-light-on-secondary truncate">{title}</h4>
            <p className="font-body text-label-xs text-dark-secondary truncate">{subtitle}</p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-dark-on-surface-variant">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" aria-hidden="true" />
                <span className="text-label-xs">{date}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" aria-hidden="true" />
                <span className="text-label-xs">{time}</span>
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1 shrink-0">
            <IconButton icon={Edit2} size="sm" ariaLabel="Edit disturbance" onClick={onEdit} />
            <IconButton icon={Trash2} size="sm" ariaLabel="Delete disturbance" onClick={onDelete} />
          </div>
        </div>
      </div>
    )
  }
)

CompactDisturbanceCard.displayName = 'CompactDisturbanceCard'