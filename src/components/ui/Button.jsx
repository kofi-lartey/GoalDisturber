import { forwardRef } from 'react'
import Icon from './Icon'

const Button = forwardRef(({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  icon, 
  iconPosition = 'left', 
  className = '', 
  fullWidth = false, 
  ...props 
}, ref) => {
  const baseStyles = 'inline-flex items-center justify-center gap-2 rounded-full font-headline transition-colors duration-[120ms] ease-[ease-out] focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo focus-visible:ring-offset-2'

  const variants = {
    primary: 'bg-slate-navy hover:bg-slate-navy-hover dark:bg-dark-primary dark:hover:bg-dark-primary-hover text-light-on-secondary dark:text-dark-on-primary shadow-[var(--shadow-badge)] px-4 py-2',
    secondary: 'bg-soft-lavender dark:bg-dark-primary-container hover:bg-hairline text-light-on-primary-container dark:text-dark-on-primary-container px-4 py-2',
    ghost: 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface px-3 py-1.5',
    icon: 'w-9 h-9 p-0 bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline text-charcoal dark:text-dark-on-surface hover:bg-soft-lavender',
  }

  const sizeStyles = {
    sm: 'text-label-sm px-3 py-1.5',
    md: 'text-label-lg px-4 py-2',
    lg: 'text-label-lg px-5 py-2.5',
  }

  const iconSizes = {
    sm: 14,
    md: 16,
    lg: 18,
  }

  const iconSize = icon ? iconSizes[size] : 18
  const IconComponent = typeof icon === 'function' || (icon && typeof icon === 'object' && icon.$$typeof) ? icon : null

  const renderIcon = () => {
    if (!icon) return null
    if (IconComponent) {
      return <IconComponent size={iconSize} strokeWidth={1.8} aria-hidden="true" />
    }
    return <Icon name={icon} size={iconSize} />
  }

  return (
    <button
      ref={ref}
      className={`${baseStyles} ${variants[variant]} ${sizeStyles[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {icon && iconPosition === 'left' && renderIcon()}
      {children}
      {icon && iconPosition === 'right' && renderIcon()}
    </button>
  )
})

Button.displayName = 'Button'

export default Button