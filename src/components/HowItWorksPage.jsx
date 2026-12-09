import {
  Target,
  ListChecks,
  BellRing,
  Trophy,
  ArrowRight,
  Sparkles,
  MessageCircle,
  AppWindow,
  Smartphone,
} from 'lucide-react'
import Navbar from './Navbar'
import Footer from './Footer'
import { Link } from 'react-router-dom'
import PublicPageShell from './PublicPageShell'

const steps = [
  {
    number: '01',
    icon: Target,
    title: 'Set one clear goal',
    description:
      'Start with the outcome you want. Give it a name, a timeframe, and the reason it matters so the goal feels real, not vague.',
    detail: 'Example: “Finish my portfolio website by June.”',
  },
  {
    number: '02',
    icon: ListChecks,
    title: 'Break it into monthly tasks',
    description:
      'GoalDisturber turns a big ambition into a checklist you can actually complete. Each month gets focused actions instead of an overwhelming master plan.',
    detail: 'Small steps, visible progress, less procrastination.',
  },
  {
    number: '03',
    icon: BellRing,
    title: 'Get disturbed at the right time',
    description:
      'Choose the nudges that fit your day. Friendly reminders show up where you already are so your goal does not disappear after day one.',
    detail: 'WhatsApp, browser, and mobile PWA reminders.',
  },
  {
    number: '04',
    icon: Trophy,
    title: 'Track progress and stay accountable',
    description:
      'Check off tasks, watch momentum build, and share wins on the Goal Wall when you want public accountability.',
    detail: 'Consistency becomes visible — and motivating.',
  },
]

const channels = [
  {
    icon: MessageCircle,
    label: 'WhatsApp nudges',
    text: 'Quick reminders in the chat app you already check every day.',
  },
  {
    icon: AppWindow,
    label: 'Browser extension',
    text: 'A lightweight prompt while you work, so your goal stays in view.',
  },
  {
    icon: Smartphone,
    label: 'Mobile PWA',
    text: 'Check in from anywhere and keep your checklist close at hand.',
  },
]

const outcomes = [
  'Turn vague intentions into concrete next actions.',
  'Build a routine with reminders that feel helpful, not noisy.',
  'See what is done, what is next, and what needs attention.',
  'Use community momentum when motivation dips.',
]

export default function HowItWorksPage() {
  return (
    <PublicPageShell>
      <div className="flex flex-col items-center gap-10 px-5 pb-12 pt-5 lg:px-6">
        <Navbar route="how-it-works" />

        <header className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-hairline bg-light-surface px-3 py-1 font-headline text-label-sm uppercase tracking-[0.2em] text-electric-indigo shadow-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            How It Works
          </span>
          <h1 className="font-display text-display-lg-mobile leading-tight tracking-tight text-charcoal lg:text-display-lg">
            A simple system for finishing what you start
          </h1>
          <p className="max-w-2xl text-pretty font-body text-body-md text-light-on-surface-variant">
            GoalDisturber helps you move from intention to action. Pick a goal, break it into
            monthly tasks, get timely nudges, and track progress until it is done.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded bg-electric-indigo px-5 py-2.5 font-headline text-label-lg text-light-on-primary shadow-[0_10px_22px_-6px_rgba(91,75,255,0.45)] transition-colors duration-[120ms] ease-out hover:bg-slate-navy"
            >
              Start free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/goal-wall"
              className="inline-flex items-center gap-2 rounded border border-hairline bg-light-surface px-4 py-2.5 font-headline text-label-lg text-charcoal shadow-[0_6px_16px_-6px_rgba(36,33,69,0.08)] transition-colors duration-[120ms] ease-out hover:bg-soft-lavender"
            >
              See the Goal Wall
            </Link>
          </div>
        </header>

        <section aria-label="How GoalDisturber works" className="w-full max-w-[980px]">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {steps.map((step) => {
              const Icon = step.icon
              return (
                <article
                  key={step.number}
                  className="group flex flex-col gap-4 rounded-lg border border-hairline bg-light-surface p-5 shadow-[0_14px_30px_-18px_rgba(36,33,69,0.3)] transition-all duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-1 hover:border-dashed-border"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-md bg-soft-lavender text-electric-indigo transition-transform duration-[220ms] group-hover:scale-110">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="font-headline text-label-sm tracking-[0.18em] text-slate-muted">
                      STEP {step.number}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h2 className="font-headline text-headline-md text-charcoal">{step.title}</h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {step.description}
                    </p>
                  </div>
                  <p className="mt-auto rounded-md border border-hairline bg-shell-surface px-3 py-2 font-body text-body-sm text-charcoal">
                    {step.detail}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        <section
          aria-label="Reminder channels"
          className="grid w-full max-w-[980px] gap-4 rounded-xl border border-hairline bg-light-surface p-6 shadow-[0_18px_40px_-20px_rgba(36,33,69,0.25)] lg:grid-cols-[1.1fr_0.9fr]"
        >
          <div className="flex flex-col gap-4">
            <div>
              <p className="font-headline text-label-sm uppercase tracking-[0.2em] text-electric-indigo">
                Disturbance, done kindly
              </p>
              <h2 className="mt-2 font-display text-headline-lg leading-tight tracking-tight text-charcoal">
                Reminders that meet you where you are
              </h2>
              <p className="mt-2 max-w-xl font-body text-body-md text-light-on-surface-variant">
                The best reminder is the one you actually see. GoalDisturber is designed to nudge you
                gently across the channels you already use.
              </p>
            </div>

            <div className="grid gap-3">
              {channels.map((channel) => {
                const Icon = channel.icon
                return (
                  <div
                    key={channel.label}
                    className="flex items-start gap-3 rounded-md border border-hairline bg-shell-surface p-3"
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-soft-lavender text-electric-indigo">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-headline text-title-md text-charcoal">{channel.label}</h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {channel.text}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="font-body text-label-sm text-slate-muted">
              Some channels are planned integrations and may not be available yet.
            </p>
          </div>

          <div className="flex flex-col justify-center gap-4 rounded-lg border border-dashed border-dashed-border bg-soft-lavender/50 p-5">
            <p className="font-headline text-label-sm uppercase tracking-[0.2em] text-electric-indigo">
              What you get
            </p>
            <ul className="flex flex-col gap-3">
              {outcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-3">
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-electric-indigo"
                    aria-hidden="true"
                  />
                  <span className="font-body text-body-md text-charcoal">{outcome}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/signup"
              className="mt-2 inline-flex w-fit items-center gap-1.5 rounded bg-electric-indigo px-4 py-2 font-headline text-label-lg text-light-on-primary shadow-[0_8px_18px_-6px_rgba(91,75,255,0.5)] transition-colors duration-[120ms] ease-out hover:bg-slate-navy"
            >
              Create your first goal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

      <div className="border-t border-hairline bg-light-surface px-5 py-7 lg:px-6">
        <Footer />
      </div>
    </PublicPageShell>
  )
}
