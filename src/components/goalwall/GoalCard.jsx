import { useState } from 'react'
import { Heart, Lock, Globe, Eye, Copy, Check, Clock, Tag } from 'lucide-react'
import { Link } from 'react-router-dom'
import GoalTimeline from '../ui/GoalTimeline'
import ProgressRing from './ProgressRing'
import { resolveGoalTimeline } from '../../utils/goalTimeline'

export default function GoalCard({
  goal,
  image = goal?.image,
  alt = goal?.alt || goal?.goalTitle || goal?.title || 'Goal image',
  badge,
  badgeTone = goal?.badgeTone || 'bg-light-surface border-hairline text-electric-indigo-hover',
  category = goal?.categoryLabel || goal?.category || '',
  name = goal?.name || goal?.user?.name || '',
  goalTitle = goal?.goalTitle || goal?.title || '',
  author = goal?.author || goal?.ownerName || '',
  durationMonths = goal?.durationMonths,
  currentMonth = goal?.currentMonth,
  currentWeek = goal?.currentWeek,
  weekOfMonth = goal?.weekOfMonth,
  progress = goal?.progress ?? goal?.progressPercentage,
  featured = goal?.featured || false,
  tilt = goal?.tilt || '',
  liked = false,
  likes = goal?.likes ?? 0,
  onToggleLike,
  visibility = goal?.visibility || 'public',
  plan = goal?.plan,
  ownerProfileImageUrl = null,
  isOwn = false,
}) {
  const [copied, setCopied] = useState(false)
  const isPublic = visibility === 'public'
  const displayImage = isOwn && ownerProfileImageUrl ? ownerProfileImageUrl : image
  const shadow = featured ? 'shadow-[0_22px_44px_-12px_rgba(36,33,69,0.16)] hover:-translate-y-1.5' : 'shadow-[0_18px_36px_-12px_rgba(36,33,69,0.12)] hover:-translate-y-1'
  const planText = plan ? `${plan.title}\n${plan.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}` : ''

  const timeline = resolveGoalTimeline({ ...goal, durationMonths, currentMonth, currentWeek, weekOfMonth, progress })
  const title = goalTitle || name || 'Untitled goal'
  const authorName = author || (name && name !== title ? name : '')
  const initialsSource = authorName || name || title || 'G'
  const initials = initialsSource.split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
  const shortCategory = category.split('·').pop()?.trim() || category
  const rawBadge = (badge ?? goal?.badge ?? '')?.replace(/^\s*\d+%\s*·\s*/, '')
  const displayBadge = rawBadge || (timeline.totalMonths ? `M${timeline.currentMonth}/${timeline.totalMonths}` : '')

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

  const chipClass = 'inline-flex items-center gap-1 rounded-full border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant px-1.5 py-0.5 font-headline text-[10px] leading-4 text-charcoal dark:text-dark-on-surface tabular-nums'

  return (
    <article className={`flex flex-col justify-between gap-2 rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-2.5 text-left transition-transform duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] hover:rotate-0 ${shadow} ${tilt} ${featured ? 'relative z-10' : ''}`}>
      <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-md border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant">
        {displayImage ? (
          <img src={displayImage} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden') }} className="h-full w-full object-cover" />
        ) : null}
        <div className={`${displayImage ? 'hidden' : 'flex'} absolute inset-0 items-center justify-center bg-gradient-to-br from-soft-lavender via-shell-surface to-mint-fill`}>
          <div className="flex flex-col items-center gap-1.5 px-4 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-light-surface/80 border border-hairline font-headline text-label-sm text-electric-indigo">
              {initials}
            </span>
            <span className="font-headline text-label-xs text-charcoal/80 line-clamp-1">{title}</span>
          </div>
        </div>
        {displayBadge ? <span className={`absolute right-2 top-2 rounded-full px-2 py-0.5 font-headline text-[10px] tabular-nums shadow-sm border ${badgeTone}`}>{displayBadge}</span> : null}
        {onToggleLike ? (
          <button type="button" aria-pressed={liked} aria-label={`Like ${authorName || title}'s goal`} onClick={onToggleLike} className="absolute left-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-light-surface/90 dark:bg-dark-surface/90 border border-hairline dark:border-dark-outline px-1.5 py-0.5 font-headline text-[11px] leading-4 text-charcoal dark:text-dark-on-surface shadow-sm">
            <Heart size={12} strokeWidth={1.8} aria-hidden="true" className={liked ? 'text-blush-text fill-current' : 'text-electric-indigo-hover'} />
            <span className="tabular-nums">{likes + (liked ? 1 : 0)}</span>
          </button>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-0.5">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="font-headline text-[14px] leading-[18px] text-charcoal dark:text-dark-on-surface line-clamp-2">{title}</h2>
            {authorName ? (
              <p className="mt-0.5 flex items-center gap-1.5" aria-label={`By ${authorName}`}>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-soft-lavender dark:bg-dark-primary-container font-headline text-[9px] text-electric-indigo dark:text-dark-primary" aria-hidden="true">{initials}</span>
                <span className="truncate font-body text-[11px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">{authorName}</span>
              </p>
            ) : null}
          </div>
          <ProgressRing progress={timeline.progress} size={38} stroke={4} labelClassName="text-[10px]" />
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {shortCategory ? (
            <span className={chipClass} title={category} aria-label={`Category: ${category}`}>
              <Tag size={10} strokeWidth={1.8} aria-hidden="true" className="text-electric-indigo-hover" />
              <span className="max-w-[120px] truncate">{shortCategory}</span>
            </span>
          ) : null}
          {timeline.totalMonths ? (
            <span className={chipClass} aria-label={`Duration: ${timeline.totalMonths} months`}>
              <Clock size={10} strokeWidth={1.8} aria-hidden="true" className="text-electric-indigo-hover" />
              {timeline.totalMonths}mo
            </span>
          ) : null}
          <span
            aria-label={`Visibility: ${isPublic ? 'Public' : 'Private'}`}
            className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-headline text-[10px] leading-4 border ${isPublic ? 'bg-mint-fill text-mint-text border-mint-text/10' : 'bg-light-surface dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant border-hairline dark:border-dark-outline'}`}
          >
            {isPublic ? <Globe size={10} strokeWidth={1.8} aria-hidden="true" /> : <Lock size={10} strokeWidth={1.8} aria-hidden="true" />}
            {isPublic ? 'Public' : 'Private'}
          </span>
        </div>

        <GoalTimeline timeline={timeline} />
      </div>

      <div className="px-0.5">
        {isPublic ? (
          <div className="flex items-center gap-1.5">
            <Link title="View details" aria-label="View details" to={'/goal-detail?id=' + encodeURIComponent(goal?.id || '') + (goal?.curriculumId ? '&curriculum=' + encodeURIComponent(goal.curriculumId) : '')} className="inline-flex h-7 flex-1 items-center justify-center rounded-full border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-charcoal dark:text-dark-on-surface hover:bg-soft-lavender dark:hover:bg-dark-primary-container transition-colors">
              <Eye size={13} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <button type="button" title={copied ? 'Copied!' : 'Copy plan'} aria-label={copied ? 'Copied!' : 'Copy plan'} onClick={copyPlan} disabled={!plan} className="inline-flex h-7 flex-1 items-center justify-center rounded-full bg-electric-indigo text-white hover:bg-electric-indigo-hover disabled:opacity-50 transition-colors">
              {copied ? <Check size={13} strokeWidth={1.8} aria-hidden="true" /> : <Copy size={13} strokeWidth={1.8} aria-hidden="true" />}
            </button>
          </div>
        ) : (
          <p className="rounded-md border border-dashed border-hairline dark:border-dark-outline bg-shell-surface/70 dark:bg-dark-surface-variant/50 px-2 py-1.5 font-body text-[11px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Private plan — make it public to view or copy it.
          </p>
        )}
      </div>
    </article>
  )
}
