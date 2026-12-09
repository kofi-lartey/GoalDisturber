import { ArrowRight, Megaphone, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ShareCtaCard() {
  return (
    <section className="bg-electric-indigo text-light-on-primary rounded-lg p-gutter-lg shadow-[0_14px_28px_-8px_rgba(91,75,255,0.35)] flex flex-col gap-gutter-md overflow-hidden relative">
      <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-light-surface/10" aria-hidden="true" />
      <div className="absolute right-8 -bottom-8 w-20 h-20 rounded-full bg-light-surface/10" aria-hidden="true" />

      <div className="flex items-start gap-gutter-sm relative">
        <span className="w-10 h-10 rounded-md bg-light-surface/15 flex items-center justify-center shrink-0">
          <Megaphone size={20} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1 font-headline text-label-sm text-light-on-primary/80 uppercase tracking-[0.12em]">
            <Sparkles size={12} strokeWidth={1.8} aria-hidden="true" />
            Community
          </p>
          <h3 className="mt-1 font-headline text-headline-md">Share your streak</h3>
        </div>
      </div>

      <p className="font-body text-body-sm text-light-on-primary/90 leading-5 relative">
        Make any goal public to unlock community cheers and daily accountability.
      </p>

      <Link
        to="/describe"
        className="relative w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-light-surface text-electric-indigo hover:bg-soft-lavender font-headline text-label-lg transition-colors duration-state-change ease-state-change"
      >
        <span>Create public goal</span>
        <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
      </Link>
    </section>
  )
}
