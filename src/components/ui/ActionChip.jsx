import { forwardRef } from 'react'
import { Button } from './index'

export const ActionChip = forwardRef(
  ({ icon: IconComponent, label, primary = false, onClick, className = '' }, ref) => {
    return (
      <Button
        ref={ref}
        variant={primary ? 'primary' : 'ghost'}
        size="sm"
        onClick={onClick}
        className={`gap-1 ${className}`}
      >
        <IconComponent size={16} aria-hidden="true" />
        {label}
      </Button>
    )
  }
)

ActionChip.displayName = 'ActionChip'