import { forwardRef } from 'react'
import { Button } from '../ui'
import { Smartphone, MessageCircle } from 'lucide-react'

export const CompactCTACard = forwardRef(
  ({ title, subtitle, icon: IconComponent, ctaLabel = 'Connect', onCTAClick, className = '' }, ref) => {
    const Icon = IconComponent || Smartphone
    return (
      <article ref={ref} className={`bg-electric-indigo text-light-on-primary rounded-lg p-4 shadow-[var(--shadow-cta)] flex flex-col items-center justify-center text-center gap-3 ${className}`}>
        <div className="w-8 h-8 text-electric-indigo-hover">
          <Icon className="w-full h-full" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-headline text-headline-sm text-light-on-primary">{title}</h3>
          <p className="font-body text-label-sm text-light-on-primary/90 text-pretty">{subtitle}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={onCTAClick}>
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          {ctaLabel}
        </Button>
      </article>
    )
  }
)

CompactCTACard.displayName = 'CompactCTACard'