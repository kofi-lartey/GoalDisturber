import { Clock, Tag } from 'lucide-react'
import GoalTimeline from './ui/GoalTimeline'
import ProgressRing from './goalwall/ProgressRing'
import { resolveGoalTimeline } from '../utils/goalTimeline'

export default function GoalCard({ goal, imageUrl = null }) {
  const shadow = goal.featured
    ? 'shadow-[0_22px_44px_-12px_rgba(36,33,69,0.16)] hover:-translate-y-1.5'
    : 'shadow-[0_18px_36px_-12px_rgba(36,33,69,0.12)] hover:-translate-y-1'
  const src = imageUrl || goal.image

  const timeline = resolveGoalTimeline(goal)
  const title = goal.goalTitle || goal.title || goal.name || 'Untitled goal'
  const author = goal.author || goal.ownerName || (goal.name && goal.name !== title ? goal.name : '')
  const initialsSource = author || goal.name || title || 'G'
  const initials = initialsSource.split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
  const shortCategory = (goal.category || '').split('·').pop()?.trim() || goal.category || ''
  const displayBadge = (goal.badge || '')?.replace(/^\s*\d+%\s*·\s*/, '') || (timeline.totalMonths ? `M${timeline.currentMonth}/${timeline.totalMonths}` : '')

  const chipClass = 'inline-flex items-center gap-1 rounded-full border border-hairline bg-shell-surface px-1.5 py-0.5 font-headline text-[10px] leading-4 text-charcoal tabular-nums'

  return (
    <article
      className={`flex flex-col justify-between gap-2 rounded-lg border border-hairline bg-light-surface p-2.5 text-left transition-transform duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] hover:rotate-0 ${shadow} ${goal.tilt} ${
        goal.featured ? 'relative z-10' : ''
      }`}
    >
      <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-md border border-hairline bg-shell-surface">
        {src ? (
          <img src={src} alt={goal.alt} className="h-full w-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <div className="flex flex-col items-center gap-1.5 px-4 text-center" aria-hidden="true">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-light-surface/80 border border-hairline font-headline text-label-sm text-electric-indigo">
              {initials}
            </span>
            <span className="font-headline text-label-xs text-charcoal/80 line-clamp-1">{title}</span>
          </div>
        )}
        {displayBadge ? (
          <span
            className={`absolute right-2 top-2 rounded-full px-2 py-0.5 font-headline text-[10px] tabular-nums shadow-sm ${goal.badgeTone || 'bg-light-surface border-hairline text-electric-indigo-hover'}`}
          >
            {displayBadge}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5 px-0.5 pb-0.5">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="font-headline text-[14px] leading-[18px] text-charcoal line-clamp-2">{title}</h2>
            {author ? (
              <p className="mt-0.5 flex items-center gap-1.5" aria-label={`By ${author}`}>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-soft-lavender font-headline text-[9px] text-electric-indigo" aria-hidden="true">{initials}</span>
                <span className="truncate font-body text-[11px] leading-4 text-light-on-surface-variant">{author}</span>
              </p>
            ) : null}
          </div>
          <ProgressRing progress={timeline.progress} size={38} stroke={4} labelClassName="text-[10px]" />
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {shortCategory ? (
            <span className={chipClass} title={goal.category} aria-label={`Category: ${goal.category}`}>
              <Tag size={10} strokeWidth={1.8} aria-hidden="true" className="text-electric-indigo-hover" />
              <span className="max-w-[120px] truncate">{shortCategory}</span>
            </span>
          ) : null}
          {timeline.totalMonths ? (
            <span className={chipClass} aria-label={`Duration: ${timeline.totalMonths} months`}>
              <Clock size={10} strokeWidth={1.8} aria-hidden="true" className="text-electric-indigo-hover" />
              {timeline.totalMonths}mo
            </span>
          ) : null}
        </div>

        <GoalTimeline timeline={timeline} />
      </div>
    </article>
  )
}
