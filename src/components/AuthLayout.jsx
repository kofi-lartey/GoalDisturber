import { ArrowLeft } from 'lucide-react'
import logo from '../assets/GoalDisturberLogo.png'
import { goals } from '../data/goals'
import GoalCarousel from './GoalCarousel'
import { Link } from 'react-router-dom'
import mainPageBg from '../assets/MianPageBg2.jpg.jpg'

const communitySlides = [goals[1], goals[2], goals[0], goals[3]].map((goal) => ({
  goal: { ...goal, tilt: '' },
}))

const chips = [
  { goal: goals[1], className: 'left-4 top-6', delay: '0s' },
  { goal: goals[2], className: 'right-4 top-16', delay: '1.4s' },
  { goal: goals[0], className: 'left-6 bottom-6', delay: '0.8s' },
  { goal: goals[3], className: 'right-6 bottom-4', delay: '2s' },
]

function FloatingChip({ goal, className, delay }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-float-slow pointer-events-none absolute z-0 hidden items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1.5 shadow-[0_10px_24px_-12px_rgba(36,33,69,0.4)] backdrop-blur-md xl:flex ${className}`}
      style={{ animationDelay: delay }}
    >
      <span className="h-2 w-2 rounded-full bg-electric-indigo" />
      <span className="font-body text-label-sm text-charcoal">
        {goal.name.split('·')[0].trim()} · {goal.badge}
      </span>
    </div>
  )
}

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  previewGoal,
  previewLabel = 'Live preview',
}) {
  const slides = previewGoal
    ? [{ goal: { ...previewGoal, tilt: '' }, label: previewLabel }, ...communitySlides]
    : communitySlides

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat p-3 sm:p-4 lg:p-6"
      style={{ backgroundImage: `url(${mainPageBg})` }}
    >
      <div className="relative mx-auto flex min-h-[640px] w-full max-w-[1440px] flex-col overflow-hidden rounded-2xl bg-light-surface shadow-[0_24px_60px_-20px_rgba(36,33,69,0.25)] lg:min-h-[720px] lg:flex-row">
        <Link
          to="/"
          className="absolute right-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white/80 px-3 py-1.5 font-body text-label-lg text-slate-muted shadow-sm backdrop-blur-md transition-colors duration-[120ms] hover:text-charcoal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
      {/* Left half — goal card carousel */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-soft-lavender/40 px-5 py-10 lg:border-r lg:border-hairline">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric-indigo/20 blur-3xl" />
        {chips.map((chip) => (
          <FloatingChip key={chip.goal.id} {...chip} />
        ))}
        <div className="relative z-10 w-full">
          <GoalCarousel slides={slides} />
        </div>
      </div>

      {/* Right half — glass form */}
      <div className="flex flex-1 items-center justify-center px-5 py-10 lg:px-10">
        <div className="w-full max-w-[440px]">
          <Link
            to="/"
            className="group mb-6 inline-flex w-fit items-center gap-3 rounded-2xl bg-white/80 px-3 py-2 shadow-[0_10px_24px_-14px_rgba(36,33,69,0.22)] ring-1 ring-white/70 backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5"
            aria-label="GoalDisturber home"
          >
            <span className="inline-flex h-10 items-center rounded-xl bg-soft-lavender/50 px-2 py-1 ring-1 ring-electric-indigo/10">
              <img src={logo} alt="" aria-hidden="true" className="block h-full w-auto shrink-0 object-contain" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-headline text-[1rem] font-semibold tracking-tight text-charcoal">
                Goal<span className="text-electric-indigo">Disturber</span>
              </span>
              <span className="mt-0.5 font-body text-[10px] font-medium tracking-[0.14em] text-slate-muted uppercase">
                gentle nudges
              </span>
            </span>
            </Link>

          <div className="rounded-xl border border-white/60 bg-white/80 p-6 shadow-[0_24px_60px_-20px_rgba(36,33,69,0.4)] backdrop-blur-md sm:p-8">
            {title && <h1 className="font-display text-headline-md text-charcoal">{title}</h1>}
            {subtitle && (
              <p className="mt-1 text-pretty font-body text-body-md text-light-on-surface-variant">
                {subtitle}
              </p>
            )}
            <div className={title || subtitle ? 'mt-6' : ''}>{children}</div>
            {footer && <div className="mt-6 text-center">{footer}</div>}
          </div>

          <p className="mt-4 font-body text-label-sm text-slate-muted">
            © 2026 GoalDisturber. Demo authentication.
          </p>
        </div>
      </div>
      </div>
    </div>
  )
}