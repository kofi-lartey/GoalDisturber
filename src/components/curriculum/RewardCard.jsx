import { Trophy, Lock, Sparkles, PartyPopper } from 'lucide-react'

export function RewardCard({ reward, unlocked, claimed, onClaim }) {
  return (
    <div className={`rounded-2xl border p-4 sm:p-5 transition ${unlocked ? 'border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10' : 'border-hairline bg-light-surface dark:border-dark-outline dark:bg-dark-surface'}`}>
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${unlocked ? 'bg-amber-400 text-white shadow-sm' : 'bg-shell-surface text-light-on-surface-variant dark:bg-dark-surface-variant dark:text-dark-on-surface-variant'}`}>
          {unlocked ? <Trophy className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
        </span>
        <div className="min-w-0">
          <p className="font-headline text-label-xs uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">Monthly reward</p>
          <p className="font-headline text-title-sm text-charcoal dark:text-dark-on-surface">
            {claimed ? 'Claimed!' : unlocked ? 'Unlocked - claim it' : 'Locked'}
          </p>
        </div>
        {unlocked && !claimed && <Sparkles className="ml-auto h-5 w-5 text-amber-500" />}
        {claimed && <PartyPopper className="ml-auto h-5 w-5 text-amber-500" />}
      </div>
      <div className={`mt-3 rounded-xl border px-3 py-3 text-label-sm ${unlocked ? 'border-amber-300/70 bg-white/70 text-charcoal dark:bg-dark-surface/60 dark:text-dark-on-surface' : 'border-dashed border-hairline text-light-on-surface-variant dark:border-dark-outline dark:text-dark-on-surface-variant'}`}>
        <div className="flex items-start gap-2">
          <Sparkles className={`mt-0.5 h-4 w-4 shrink-0 ${unlocked ? 'text-amber-500' : 'opacity-40'}`} />
          <span className={unlocked ? '' : 'blur-[2px] select-none'}>{reward.title}</span>
        </div>
      </div>
      {!unlocked && <p className="mt-2 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Complete the Monthly Climax Task to reveal and claim this reward.</p>}
      {unlocked && !claimed && onClaim && (
        <button type="button" onClick={onClaim} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-4 py-2.5 font-headline text-label-sm text-white transition hover:bg-amber-600">
          <Trophy className="h-4 w-4" /> Claim reward
        </button>
      )}
      {claimed && <p className="mt-2 text-[11px] text-amber-700 dark:text-amber-300">Reward claimed. You earned it.</p>}
    </div>
  )
}
