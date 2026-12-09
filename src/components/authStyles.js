export const inputClass =
  'w-full rounded-md border border-hairline bg-light-surface px-3 py-2.5 font-body text-body-md text-charcoal shadow-sm outline-none transition-colors duration-[120ms] ease-out placeholder:text-slate-muted focus:border-electric-indigo'

export const labelClass = 'mb-1 block font-headline text-label-lg text-charcoal'

export const primaryButtonClass =
  'inline-flex w-full items-center justify-center gap-2 rounded bg-electric-indigo px-4 py-2.5 font-headline text-label-lg text-light-on-primary shadow-[0_8px_18px_-6px_rgba(91,75,255,0.5)] transition-colors duration-[120ms] ease-out hover:bg-slate-navy disabled:cursor-not-allowed disabled:opacity-60'

export const linkClass =
  'font-headline text-label-lg text-electric-indigo hover:underline'

export function go(hash) {
  window.location.pathname = hash.replace(/^#/, '')
}

import { FEATURED_GOALS as featuredGoals } from '../data/goals.unified'

export function buildPreviewGoal({ fullName = '', nickname = '', progress = 0 }) {
  const member = fullName.trim() ? `${fullName.trim()} · New Member` : 'Your Name · New Member'
  return {
    id: 'preview',
    image: featuredGoals[2]?.image || 'https://placehold.co/600x400/EAE8FF/5B4BFF.png?text=Goal&font=source-sans-pro',
    alt: 'Goal card preview',
    badge: `${progress}% · M1/4`,
    badgeTone: 'bg-light-surface border-hairline text-electric-indigo-hover',
    category: 'YOUR FIRST GOAL',
    name: member,
    task: nickname.trim() ? `@${nickname.trim()}` : 'Your goal starts here',
    tilt: '',
    featured: false,
    progress,
  }
}