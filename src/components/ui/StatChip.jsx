import { forwardRef } from 'react'
import { Badge, Icon } from './index'

export const StatChip = forwardRef(
  ({ icon: IconComponent, value, variant = 'default', className = '' }, ref) => {
    const Icon = IconComponent
    const badgeVariants = {
      success: 'success',
      error: 'error',
      default: 'default',
    }
    return (
      <Badge
        ref={ref}
        variant={badgeVariants[variant]}
        className={`gap-1 ${className}`}
      >
        <Icon size={12} />
        <span>{value}</span>
      </Badge>
    )
  }
)

StatChip.displayName = 'StatChip'