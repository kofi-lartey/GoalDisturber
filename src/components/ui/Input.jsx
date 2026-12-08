import { forwardRef } from 'react'
import Icon from './Icon'
import { Search } from 'lucide-react'

const Input = forwardRef(({ variant = 'default', icon, placeholder, className = '', ...props }, ref) => {
  const baseStyles = 'w-full bg-transparent border-none p-0 text-body-sm text-charcoal dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:ring-0 focus:outline-none'

  const variants = {
    default: '',
    search: '',
  }

  return (
    <div className="flex items-center gap-gutter-sm bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-full px-3.5 py-1.5 focus-within:border-electric-indigo transition-colors duration-[120ms] ease-[ease-out]">
      {icon && <Search size={14} strokeWidth={1.8} className="shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />}
      <input
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${className}`}
        placeholder={placeholder}
        {...props}
      />
    </div>
  )
})

Input.displayName = 'Input'

export default Input