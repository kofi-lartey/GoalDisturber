import { forwardRef } from 'react'
import { Button } from './index'

export const IconButton = forwardRef(
  ({ icon: IconComponent, variant = 'ghost', size = 'sm', onClick, ariaLabel, className = '' }, ref) => {
    return (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        onClick={onClick}
        aria-label={ariaLabel}
        className={`p-0 ${className}`}
      >
        <IconComponent size={size === 'sm' ? 14 : 16} aria-hidden="true" />
      </Button>
    )
  }
)

IconButton.displayName = 'IconButton'