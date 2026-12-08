import { forwardRef } from 'react'

const progressColors = {
  'electric-indigo': { stroke: '#5B4BFF', track: '#EAE8FF' },
  'blush': { stroke: '#B83B5E', track: '#FCE8EE' },
  'mint': { stroke: '#1B7D57', track: '#E6F7F0' },
}

const sizeMap = {
  sm: { r: 14, strokeWidth: 3, fontSize: '10px', box: 36 },
  md: { r: 19, strokeWidth: 4.5, fontSize: '11px', box: 48 },
  lg: { r: 24, strokeWidth: 6, fontSize: '13px', box: 60 },
}

export const ProgressRing = forwardRef(
  ({ value = 0, label, sub, color = 'electric-indigo', size = 'md', className = '' }, ref) => {
    const colors = progressColors[color] || progressColors['electric-indigo']
    const { r, strokeWidth, fontSize, box } = sizeMap[size]
    const circumference = 2 * Math.PI * r
    const offset = circumference - (Math.min(Math.max(value, 0), 100) / 100) * circumference

    return (
      <div
        ref={ref}
        className={`flex flex-col items-center gap-1 ${className}`}
        style={{ width: box, height: box }}
      >
        <svg viewBox={`0 0 ${box} ${box}`} className="w-full h-full -rotate-90" aria-hidden="true">
          <circle cx={box / 2} cy={box / 2} r={r} fill="none" stroke={colors.track} strokeWidth={strokeWidth} />
          <circle
            cx={box / 2}
            cy={box / 2}
            r={r}
            fill="none"
            stroke={colors.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
          />
        </svg>
        <div className="flex flex-col items-center" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <span className="font-label" style={{ fontSize, lineHeight: 1 }}>
            {Math.round(value)}%
          </span>
        </div>
        <div className="flex flex-col items-center text-center mt-[calc(100%-8px)]" style={{ pointerEvents: 'none' }}>
          <span className="font-label text-[10px] text-electric-indigo-hover dark:text-dark-primary tracking-wide truncate w-full max-w-[100%]">{label}</span>
          {sub && <span className="font-headline text-[11px] text-charcoal dark:text-dark-on-surface truncate w-full max-w-[100%]">{sub}</span>}
        </div>
      </div>
    )
  }
)

ProgressRing.displayName = 'ProgressRing'