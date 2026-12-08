import { MessageCircle, AppWindow, Smartphone, Globe } from 'lucide-react'
import { useDeviceType } from '../hooks/useDeviceType'

const allChannels = [
  { icon: MessageCircle, label: 'WhatsApp', platforms: ['mobile', 'desktop'] },
  { icon: AppWindow, label: 'Chrome Web', platforms: ['desktop'] },
  { icon: Smartphone, label: 'Mobile PWA', platforms: ['mobile'] },
  { icon: Globe, label: 'Goal Wall', platforms: ['mobile', 'desktop'] },
]

export default function Platforms() {
  const { deviceType, isClient } = useDeviceType()

  if (!isClient) {
    return (
      <div
        id="features"
        className="flex flex-wrap justify-center gap-3 pt-2 max-w-[780px]"
        aria-hidden="true"
      >
        {allChannels.map((channel) => (
          <div
            key={channel.label}
            className="flex items-center justify-center gap-1 rounded-md px-4 py-3 text-light-on-surface-variant"
          >
            <channel.icon className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="font-headline text-title-md">{channel.label}</span>
          </div>
        ))}
      </div>
    )
  }

  const channels = allChannels.filter((c) => c.platforms.includes(deviceType))
  const featuredLabel = deviceType === 'mobile' ? 'Mobile PWA' : 'Chrome Web'

  return (
    <div
      id="features"
      className="flex flex-wrap justify-center gap-3 pt-2 max-w-[780px]"
    >
      {channels.map((channel) => {
        const Icon = channel.icon
        const isFeatured = channel.label === featuredLabel
        return (
          <div
            key={channel.label}
            className={`flex items-center justify-center gap-1 rounded-md px-4 py-3 ${
              isFeatured
                ? 'border border-b-2 border-b-charcoal border-hairline bg-light-surface text-charcoal shadow-[0_10px_24px_-8px_rgba(36,33,69,0.1)]'
                : 'text-light-on-surface-variant'
            }`}
          >
            <Icon
              className={`h-[18px] w-[18px] ${isFeatured ? 'text-electric-indigo-hover' : ''}`}
              aria-hidden="true"
            />
            <span className="font-headline text-title-md">{channel.label}</span>
          </div>
        )
      })}
    </div>
  )
}