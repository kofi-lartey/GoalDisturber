export function ProgressBar({ value = 0, size = 'md', className = '' }) {
  const h = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2'
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div className={`w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10 ${h} ${className}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-electric-indigo transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </div>
  )
}

export function ProgressRing({ value = 0, size = 56, stroke = 6, className = '' }) {
  const pct = Math.max(0, Math.min(100, value))
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c - (pct / 100) * c
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} strokeWidth={stroke} className="fill-none stroke-black/5 dark:stroke-white/10" />
        <circle cx={size/2} cy={size/2} r={r} strokeWidth={stroke} className="fill-none stroke-electric-indigo transition-[stroke-dashoffset] duration-500" strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <span className="absolute font-headline text-label-xs font-semibold text-charcoal dark:text-dark-on-surface">{pct}%</span>
    </div>
  )
}

export function StatPill({ icon: Icon, label, value, tone = 'indigo' }) {
  const toneClass = tone === 'amber' ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
    : tone === 'mint' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
    : 'bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary'
  return (
    <div className="flex items-center gap-3 rounded-xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${toneClass}`}>
        {Icon && <Icon className="h-5 w-5" />}
      </span>
      <div className="min-w-0">
        <p className="font-headline text-title-md leading-none text-charcoal dark:text-dark-on-surface">{value}</p>
        <p className="mt-1 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</p>
      </div>
    </div>
  )
}
