import { forwardRef } from 'react'
import { Plus, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

const BentoCard = forwardRef(({
  variant = 'default',
  icon: IconComponent,
  iconBg = 'electric-indigo',
  illustration,
  title,
  subtitle,
  href,
  to,
  onClick,
  className = '',
  ...props
}, ref) => {
  const variants = {
    default: 'bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-lg p-gutter-md shadow-[var(--shadow-card)] hover:border-dashed-border hover:shadow-[var(--shadow-card-hover)] transition-all duration-[120ms] ease-[ease-out] flex flex-col items-center justify-between text-center gap-gutter-sm min-h-[156px]',
    interactive: 'bg-light-surface/60 dark:bg-dark-surface/60 border-[1.5px] border-dashed border-dashed-border rounded-lg p-gutter-lg hover:bg-soft-lavender/40 transition-colors duration-[120ms] ease-[ease-out] flex items-center justify-center min-h-[156px] cursor-pointer',
    cta: 'bg-electric-indigo text-light-on-primary rounded-lg p-gutter-lg shadow-[var(--shadow-cta)] flex flex-col items-center justify-between text-center gap-gutter-md',
  }

  const iconBgs = {
    'electric-indigo': 'bg-electric-indigo text-light-on-primary',
    'slate-navy': 'bg-slate-navy text-light-on-secondary',
    'soft-lavender': 'bg-soft-lavender text-electric-indigo-hover',
    'mint': 'bg-mint-fill text-mint-text',
    'blush': 'bg-blush-fill text-blush-text',
  }

  const Component = to ? Link : (href ? 'a' : onClick ? 'button' : 'div')
  const Icon = IconComponent || Plus
  const showDefaultIcon = variant === 'default' && !illustration && IconComponent

  return (
    <Component
      ref={ref}
      to={to}
      href={href}
      onClick={onClick}
      role={onClick && !href && !to ? 'button' : undefined}
      tabIndex={onClick && !href && !to ? 0 : undefined}
      className={`${variants[variant]} ${className}`}
      {...props}
    >
      {illustration && (
        <div className="w-20 h-20 flex items-center justify-center" aria-hidden="true">
          {illustration}
        </div>
      )}
      {variant === 'interactive' && (
        <span className={`w-10 h-10 rounded ${iconBgs[iconBg] || iconBgs['electric-indigo']} inline-flex items-center justify-center shadow-[var(--shadow-badge)]`}>
          <Icon size={22} strokeWidth={2} aria-hidden="true" />
        </span>
      )}
      {showDefaultIcon && (
        <span className={`w-12 h-12 rounded-xl ${iconBgs[iconBg] || iconBgs['soft-lavender']} inline-flex items-center justify-center`}>
          <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
        </span>
      )}
      {(title || subtitle) && (
        <div className="flex flex-col gap-gutter-xs">
          {title && <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{title}</h2>}
          {subtitle && <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{subtitle}</p>}
        </div>
      )}
      {variant === 'cta' && (
        <button type="button" className="w-full py-2 px-4 rounded-full bg-light-surface dark:bg-dark-surface hover:bg-soft-lavender dark:hover:bg-dark-primary-container text-charcoal dark:text-dark-on-surface font-headline transition-colors duration-[120ms] ease-[ease-out] shadow-[var(--shadow-badge)]">
          <span className="inline-flex items-center justify-center gap-2">
            <MessageCircle size={14} aria-hidden="true" />
            <span className="text-label-sm whitespace-nowrap">Connect WhatsApp</span>
          </span>
        </button>
      )}
    </Component>
  )
})

BentoCard.displayName = 'BentoCard'

export default BentoCard