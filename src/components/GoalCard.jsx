export default function GoalCard({ goal, imageUrl = null }) {
  const shadow = goal.featured
    ? 'shadow-[0_22px_44px_-12px_rgba(36,33,69,0.16)] hover:-translate-y-1.5'
    : 'shadow-[0_18px_36px_-12px_rgba(36,33,69,0.12)] hover:-translate-y-1'
  const src = imageUrl || goal.image

  return (
    <article
      className={`flex flex-col justify-between gap-3 rounded-lg border border-hairline bg-light-surface p-3 text-center transition-transform duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] hover:rotate-0 ${shadow} ${goal.tilt} ${
        goal.featured ? 'relative z-10' : ''
      }`}
    >
      <div className="relative flex h-52 w-full items-center justify-center overflow-hidden rounded-md border border-hairline bg-shell-surface">
        {src ? (
          <img src={src} alt={goal.alt} className="h-full w-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <div className="flex flex-col items-center gap-2 px-4" aria-hidden="true">
            <span className="w-14 h-14 rounded-full bg-light-surface/80 border border-hairline flex items-center justify-center font-headline text-title-md text-electric-indigo">
              {(goal.name || 'G').split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join('')}
            </span>
            <span className="font-headline text-label-sm text-charcoal/80">{goal.task || goal.alt || 'Goal'}</span>
          </div>
        )}
        <span
          className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 font-headline tabular-nums shadow-sm ${goal.badgeTone}`}
        >
          <span className="text-label-sm">{goal.badge}</span>
        </span>
      </div>

      <div className="flex flex-col items-center gap-1 px-1 pb-1">
        <span className="font-headline text-label-sm uppercase tracking-wider text-electric-indigo-hover">
          {goal.category}
        </span>
        <h2 className="font-headline text-title-md text-charcoal">{goal.name}</h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">{goal.task}</p>
      </div>
    </article>
  )
}