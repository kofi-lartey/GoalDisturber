import { Flame, Trophy } from 'lucide-react'

const rankStyles = {
  0: { row: 'bg-soft-lavender/60 dark:bg-dark-primary-container/40 border-electric-indigo/20 dark:border-dark-primary/30', badge: 'bg-electric-indigo text-light-on-primary', icon: Trophy },
  1: { row: 'bg-shell-surface dark:bg-dark-surface-variant border-hairline dark:border-dark-outline', badge: 'bg-mint-fill text-mint-text', icon: Flame },
  2: { row: 'bg-shell-surface dark:bg-dark-surface-variant border-hairline dark:border-dark-outline', badge: 'bg-soft-lavender text-light-on-primary-container dark:text-dark-on-primary-container', icon: Flame },
}

export default function LeaderboardCard({ streaks }) {
  return (
    <section className="bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-lg p-gutter-lg shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] flex flex-col gap-gutter-md">
      <header className="flex items-start justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-9 h-9 rounded-md bg-soft-lavender text-electric-indigo flex items-center justify-center shrink-0">
            <Flame size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Top Streaks</h2>
            <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Most consistent goal-setters</p>
          </div>
        </div>
        <span className="font-headline text-label-sm text-mint-text bg-mint-fill px-2.5 py-1 rounded-full whitespace-nowrap">This week</span>
      </header>

      <div className="flex flex-col gap-gutter-sm tabular-nums" role="list" aria-label="Top streaks this week">
        {streaks.map((s, index) => {
          const style = rankStyles[index] || rankStyles[2]
          const RankIcon = style.icon
          return (
            <div key={s.id} role="listitem" className={`flex items-center justify-between gap-gutter-sm rounded-md border px-3 py-2.5 ${style.row}`}>
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="w-5 text-center font-headline text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">{index + 1}</span>
                <img src={s.avatar} alt={`${s.name} avatar`} className="w-9 h-9 rounded-full object-cover shrink-0 border border-hairline dark:border-dark-outline" loading="lazy" />
                <div className="min-w-0">
                  <p className="font-headline text-label-lg text-charcoal dark:text-dark-on-surface truncate">{s.name}</p>
                  <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">Daily check-in streak</p>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-headline text-label-sm shrink-0 ${style.badge}`}>
                <RankIcon size={13} strokeWidth={1.8} aria-hidden="true" />
                {s.days}d
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
