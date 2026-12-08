import { forwardRef } from 'react'

const iconSizeMap = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 22,
  '3xl': 24,
}

const Icon = forwardRef(({ name, size = 'md', weight = 400, fill = 0, className = '', ...props }, ref) => {
  const pixelSize = typeof size === 'string' ? iconSizeMap[size] : size

  return (
    <span
      ref={ref}
      className={`material-symbols-outlined ${className}`}
      style={{
        fontSize: `${pixelSize}px`,
        fontVariationSettings: `'FILL' ${fill}, 'wght' ${weight}`,
        lineHeight: 1,
        display: 'inline-block',
        width: '1em',
        height: '1em',
        boxSizing: 'content-box',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        direction: 'ltr',
        verticalAlign: 'middle',
      }}
      aria-hidden="true"
      {...props}
    >
      {name}
    </span>
  )
})

Icon.displayName = 'Icon'

export default Icon