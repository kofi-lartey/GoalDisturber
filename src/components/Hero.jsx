const AVATAR =
  'https://ui-avatars.com/api/?name=GD&background=242145&color=FFFFFF&bold=true&size=64&rounded=true'
import { Link } from 'react-router-dom'

export default function Hero() {
  return (
    <section
      aria-label="Hero"
      className="flex max-w-[760px] flex-col items-center gap-3 pt-2 text-center"
    >
      <Link
        to="/goal-wall"
        className="inline-flex items-center gap-2 rounded-full border border-hairline bg-light-surface p-1 pr-3 shadow-[0_4px_12px_-4px_rgba(36,33,69,0.06)] transition-colors duration-[120ms] ease-out hover:border-dashed-border"
      >
        <span className="rounded-full bg-slate-navy px-2.5 py-0.5 font-headline text-light-on-secondary">
          <span className="text-label-sm">Live</span>
        </span>
        <span className="font-body text-body-sm text-charcoal">
        Live Goal Wall — See what people are becoming today &gt;
        </span>
      </Link>

      <h1 className="font-display text-display-lg-mobile leading-tight tracking-tight text-charcoal lg:text-display-lg">
        Stop forgetting your goals.
        <br />
        Get{' '}
        <span className="inline-block rounded-md border border-dashed-border bg-soft-lavender px-4 py-0.5 text-electric-indigo-hover">
          Disturbed
        </span>
      </h1>

      <p className="max-w-[620px] text-pretty font-body text-body-md text-light-on-surface-variant">
        Turn any goal into a monthly checklist. Then we remind you — on WhatsApp, your browser,
        and your phone — until it&apos;s done.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <Link
          to="/signup"
          className="inline-flex items-center gap-1 rounded bg-electric-indigo px-5 py-2.5 font-headline text-light-on-primary shadow-[0_10px_22px_-6px_rgba(91,75,255,0.45)] transition-colors duration-[120ms] ease-out hover:bg-slate-navy"
        >
          <span className="whitespace-nowrap text-label-lg">Start free →</span>
        </Link>
        <Link
          to="/goal-wall"
          className="inline-flex items-center gap-2 rounded border border-hairline bg-light-surface px-4 py-2 font-headline text-charcoal shadow-[0_6px_16px_-6px_rgba(36,33,69,0.08)] transition-colors duration-[120ms] ease-out hover:bg-soft-lavender"
        >
          <img src={AVATAR} alt="Goal Wall member avatar" className="h-5 w-5 rounded-full object-cover" loading="lazy" />
          <span className="whitespace-nowrap text-label-lg">Explore Goal Wall</span>
        </Link>
      </div>
    </section>
  )
}
