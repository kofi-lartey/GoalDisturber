export default function ProgressRing({ progress, size = 48, stroke = 4.5, labelClassName = 'text-label-sm' }) {
  const r = (size - stroke * 2) / 2
  const c = 2 * Math.PI * r
  const offset = c - (progress / 100) * c
  return (
    <div className="relative shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="-rotate-90" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" className="text-soft-lavender" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" className="text-electric-indigo" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset} />
      </svg>
      <span className={`absolute font-headline tabular-nums text-charcoal dark:text-dark-on-surface ${labelClassName}`}>{progress}%</span>
    </div>
  )
}
