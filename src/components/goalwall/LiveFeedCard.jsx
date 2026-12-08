import { Activity, CheckCircle2 } from 'lucide-react'

export default function LiveFeedCard({ items }) {
  return (
    <section className="bg-slate-navy text-light-on-secondary rounded-lg p-gutter-lg shadow-[0_14px_28px_-8px_rgba(36,33,69,0.28)] flex flex-col gap-gutter-md">
      <header className="flex items-start justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-9 h-9 rounded-md bg-light-surface/10 text-light-on-secondary flex items-center justify-center shrink-0">
            <Activity size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-headline text-headline-md">Live Check-ins</h2>
            <p className="font-body text-label-sm text-dark-secondary">Real-time progress from the community</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface/10 font-headline text-label-sm whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-notification-dot" aria-hidden="true" />
          Live
        </span>
      </header>

      <div className="flex flex-col gap-gutter-sm" role="list" aria-label="Live check-ins">
        {items.map((item) => (
          <div key={item.id} role="listitem" className="rounded-md bg-slate-navy-hover/90 border border-white/5 p-gutter-sm flex items-start gap-gutter-sm">
            <span className="mt-0.5 w-7 h-7 rounded-full bg-mint-fill/15 text-mint-text flex items-center justify-center shrink-0">
              <CheckCircle2 size={14} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-body text-body-sm text-light-on-secondary leading-5">
                <span className="font-headline">{item.name}</span> {item.text}
              </p>
              <p className="mt-1 font-body text-label-sm text-dark-secondary tabular-nums">{item.meta}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
