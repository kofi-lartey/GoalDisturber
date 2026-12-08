import { forwardRef } from 'react'

const Avatar = forwardRef(({ src, name, size = 24, className = '', ...props }, ref) => {
  const sizes = {
    xs: 'w-5 h-5 text-[10px]',
    sm: 'w-6 h-6 text-[12px]',
    md: 'w-8 h-8 text-[14px]',
    lg: 'w-10 h-10 text-[16px]',
    xl: 'w-12 h-12 text-[18px]',
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getColorFromName = (name) => {
    const colors = [
      'bg-electric-indigo text-light-on-primary',
      'bg-slate-navy text-light-on-secondary',
      'bg-soft-lavender text-electric-indigo-hover',
      'bg-mint-fill text-mint-text',
      'bg-blush-fill text-blush-text',
      'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300',
      'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-300',
      'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300',
    ]
    if (!name) return colors[0]
    let hash = 0
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash)
    }
    return colors[Math.abs(hash) % colors.length]
  }

  return (
    <span
      ref={ref}
      className={`${sizes[size]} rounded-full flex items-center justify-center font-headline shrink-0 ${className}`}
      {...props}
    >
      {src ? (
        <img src={src} alt={name || 'Avatar'} className="w-full h-full rounded-full object-cover" />
      ) : (
        <span className={getColorFromName(name)}>{getInitials(name)}</span>
      )}
    </span>
  )
})

Avatar.displayName = 'Avatar'

export default Avatar