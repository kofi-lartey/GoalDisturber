import { forwardRef } from 'react'

const Card = forwardRef(({ variant = 'default', title, subtitle, children, className = '', headerAction, ...props }, ref) => {
  const baseStyles = 'bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-lg shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)]'

  const variants = {
    default: 'p-gutter-lg',
    interactive: 'p-gutter-md hover:border-dashed-border transition-colors duration-[120ms] ease-[ease-out] cursor-pointer',
    action: 'p-gutter-lg flex flex-col justify-between gap-gutter-md',
    elevated: 'p-gutter-lg shadow-[0_14px_28px_-8px_rgba(36,33,69,0.32)]',
    compact: 'p-gutter-md',
  }

  return (
    <article
      ref={ref}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {(title || headerAction) && (
        <header className="flex items-center justify-between gap-gutter-sm mb-gutter-md">
          <div>
            {title && <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">{title}</h2>}
            {subtitle && <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </header>
      )}
      <div className="flex flex-col gap-gutter-md">
        {children}
      </div>
    </article>
  )
})

Card.displayName = 'Card'

export default Card