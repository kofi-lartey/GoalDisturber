export default function StatBadge({ children, tone = 'neutral', dot = false, className = '' }) {
  const tones = {
    neutral: 'bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline text-charcoal dark:text-dark-on-surface',
    mint: 'bg-mint-fill text-mint-text border border-transparent',
  }
  return (
    <span className={`inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full font-headline text-label-sm ${tones[tone] || tones.neutral} ${className}`}>
      {dot ? <span className="w-2 h-2 rounded-full bg-notification-dot" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
