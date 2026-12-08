import { forwardRef } from 'react'

const Badge = forwardRef(({ variant = 'default', children, className = '', ...props }, ref) => {
  const baseStyles = 'inline-flex items-center px-3 py-1 rounded-full font-body text-label-sm'

  const variants = {
    default: 'bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant',
    success: 'bg-mint-fill text-mint-text',
    error: 'bg-blush-fill text-blush-text',
    warning: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
    info: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
    dot: 'w-2.5 h-2.5 rounded-full ring-2 ring-electric-indigo',
  }

  return (
    <span
      ref={ref}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
})

Badge.displayName = 'Badge'

export default Badge