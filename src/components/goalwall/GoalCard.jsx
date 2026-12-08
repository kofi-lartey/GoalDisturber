import { useState } from 'react'
import { Heart, Lock, Globe, Eye, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react'

export default function GoalCard({
  goal,
  image = goal?.image,
  alt = goal?.alt || goal?.goalTitle || 'Goal image',
  badge = goal?.badge,
  badgeTone = goal?.badgeTone || 'bg-light-surface border-hairline text-electric-indigo-hover',
  category = goal?.categoryLabel || goal?.category || '',
  name = goal?.name || goal?.user?.name || '',
  task = goal?.task || (goal?.rightNow ? `Current task: ${goal.rightNow} · ${goal?.progress ?? goal?.progressPercentage ?? 0}% complete` : ''),
  featured = goal?.featured || false,
  tilt = goal?.tilt || '',
  liked = false,
  likes = goal?.likes ?? 0,
  onToggleLike,
  visibility = goal?.visibility || 'public',
  plan = goal?.plan,
}) {
  const [showPlan, setShowPlan] = useState(false)
  const [copied, setCopied] = useState(false)
  const isPublic = visibility === 'public'
  const shadow = featured ? 'shadow-[0_22px_44px_-12px_rgba(36,33,69,0.16)] hover:-translate-y-1.5' : 'shadow-[0_18px_36px_-12px_rgba(36,33,69,0.12)] hover:-translate-y-1'
  const planText = plan ? `${plan.title}\n${plan.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}` : ''

  const copyPlan = async () => {
    if (!planText) return
    try {
      await navigator.clipboard.writeText(planText)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = planText
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <article className={`flex flex-col justify-between gap-3 rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 text-center transition-transform duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] hover:rotate-0 ${shadow} ${tilt} ${featured ? 'relative z-10' : ''}`}>
      <div className="relative flex h-52 w-full items-center justify-center overflow-hidden rounded-md border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant">
        {image ? (
          <img src={image} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden') }} className="h-full w-full object-cover" />
        ) : null}
        <div className={`${image ? 'hidden' : 'flex'} absolute inset-0 items-center justify-center bg-gradient-to-br from-soft-lavender via-shell-surface to-mint-fill`}>
          <div className="flex flex-col items-center gap-2 px-4">
            <span className="w-14 h-14 rounded-full bg-light-surface/80 border border-hairline flex items-center justify-center font-headline text-title-md text-electric-indigo">
              {name.split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join('')}
            </span>
            <span className="font-headline text-label-sm text-charcoal/80">{goal?.goalTitle || 'Goal'}</span>
          </div>
        </div>
        {badge ? <span className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 font-headline tabular-nums shadow-sm border ${badgeTone}`}><span className="text-label-sm">{badge}</span></span> : null}
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          {onToggleLike ? (
            <button type="button" aria-pressed={liked} aria-label={`Like ${name}'s goal`} onClick={onToggleLike} className="inline-flex items-center gap-1 rounded-full bg-light-surface/90 dark:bg-dark-surface/90 border border-hairline dark:border-dark-outline px-2 py-0.5 font-headline text-label-sm text-charcoal dark:text-dark-on-surface shadow-sm">
              <Heart size={14} strokeWidth={1.8} aria-hidden="true" className={liked ? 'text-blush-text fill-current' : 'text-electric-indigo-hover'} />
              <span className="tabular-nums">{likes + (liked ? 1 : 0)}</span>
            </button>
          ) : null}
        </div>
        <div className="absolute left-2.5 bottom-2.5">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-headline text-label-sm shadow-sm border ${isPublic ? 'bg-mint-fill/95 text-mint-text border-mint-text/10' : 'bg-light-surface/95 dark:bg-dark-surface/95 text-light-on-surface-variant dark:text-dark-on-surface-variant border-hairline dark:border-dark-outline'}`}>
            {isPublic ? <Globe size={12} strokeWidth={1.8} aria-hidden="true" /> : <Lock size={12} strokeWidth={1.8} aria-hidden="true" />}
            {isPublic ? 'Public' : 'Private'}
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-1 px-1 pb-1">
        <span className="font-headline text-label-sm uppercase tracking-wider text-electric-indigo-hover">{category}</span>
        <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{name}</h2>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{task}</p>
      </div>

      <div className="flex flex-col gap-2 px-1">
        <div className="flex items-center justify-between gap-2 rounded-md bg-shell-surface dark:bg-dark-surface-variant border border-hairline dark:border-dark-outline px-2 py-1.5">
          <div className="min-w-0">
            <span className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Visibility</span>
            <p className="font-body text-[10px] leading-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">Set during goal creation</p>
          </div>
          <span
            aria-label={`Visibility: ${isPublic ? 'Public' : 'Private'}`}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-headline text-label-sm border ${isPublic ? 'bg-mint-fill text-mint-text border-mint-text/10' : 'bg-light-surface dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant border-hairline dark:border-dark-outline'}`}
          >
            {isPublic ? <Globe size={12} strokeWidth={1.8} aria-hidden="true" /> : <Lock size={12} strokeWidth={1.8} aria-hidden="true" />}
            {isPublic ? 'Public' : 'Private'}
          </span>
        </div>

        {isPublic ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setShowPlan((v) => !v)} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 font-headline text-label-sm text-charcoal dark:text-dark-on-surface hover:bg-soft-lavender dark:hover:bg-dark-primary-container transition-colors">
                <Eye size={14} strokeWidth={1.8} aria-hidden="true" />
                <span>{showPlan ? 'Hide plan' : 'View plan'}</span>
                {showPlan ? <ChevronUp size={14} strokeWidth={1.8} aria-hidden="true" /> : <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" />}
              </button>
              <button type="button" onClick={copyPlan} disabled={!plan} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-electric-indigo px-3 py-2 font-headline text-label-sm text-white hover:bg-electric-indigo-hover disabled:opacity-50 transition-colors">
                {copied ? <Check size={14} strokeWidth={1.8} aria-hidden="true" /> : <Copy size={14} strokeWidth={1.8} aria-hidden="true" />}
                <span>{copied ? 'Copied!' : 'Copy plan'}</span>
              </button>
            </div>

            {showPlan && plan ? (
              <div className="rounded-md border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3 text-left">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-headline text-label-sm text-electric-indigo-hover uppercase tracking-wider">Full plan</p>
                    <p className="mt-0.5 font-headline text-body-sm text-charcoal dark:text-dark-on-surface">{plan.title}</p>
                  </div>
                  <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{plan.steps.length} steps</span>
                </div>
                <ol className="mt-2 space-y-1.5">
                  {plan.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-soft-lavender text-[10px] font-headline text-electric-indigo">{i + 1}</span>
                      <span className="min-w-0">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </div>
        ) : (
          <p className="rounded-md border border-dashed border-hairline dark:border-dark-outline bg-shell-surface/70 dark:bg-dark-surface-variant/50 px-3 py-2 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-left">
            This plan is private. Make it public to view and copy the full plan.
          </p>
        )}
      </div>
    </article>
  )
}
