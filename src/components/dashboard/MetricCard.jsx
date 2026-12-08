import { forwardRef } from 'react'
import { Button } from '../ui'

const MetricCard = forwardRef(({ 
  title, 
  subtitle, 
  progress, 
  progressColor = 'electric-indigo', 
  label, 
  action,
  className = '',
  ...props 
}, ref) => {
  const progressColors = {
    'electric-indigo': { stroke: '#5B4BFF', track: '#EAE8FF' },
    'blush': { stroke: '#B83B5E', track: '#FCE8EE' },
    'mint': { stroke: '#1B7D57', track: '#E6F7F0' },
  }

  const colors = progressColors[progressColor] || progressColors['electric-indigo']
  const circumference = 2 * Math.PI * 19
  const offset = circumference - (progress / 100) * circumference

  return (
    <article ref={ref} className={`bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-lg p-gutter-sm shadow-[var(--shadow-card)] flex flex-col justify-between gap-1 ${className}`} {...props}>
      <div className="flex items-center gap-gutter-sm">
        <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="19" fill="none" stroke={colors.track} strokeWidth="4.5" />
            <circle
              cx="24"
              cy="24"
              r="19"
              fill="none"
              stroke={colors.stroke}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
            />
          </svg>
          <span className="absolute font-label text-label-sm text-charcoal dark:text-dark-on-surface tabular-nums">{progress}%</span>
        </div>
        <div className="min-w-0">
          <p className="font-label text-label-sm text-electric-indigo-hover dark:text-dark-primary tracking-wide truncate">{title}</p>
          <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-gutter-xs">
        {label && <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">{label}</p>}
        {action && <Button variant="primary" size="sm" onClick={() => {}}>{action}</Button>}
      </div>
    </article>
  )
})

MetricCard.displayName = 'MetricCard'

export default MetricCard