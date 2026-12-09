import {
  ListChecks,
  Bell,
  MessageCircle,
  AppWindow,
  Smartphone,
  Globe,
  TrendingUp,
  Users,
} from 'lucide-react'
import Navbar from './Navbar'
import Footer from './Footer'
import PublicPageShell from './PublicPageShell'

const features = [
  {
    icon: ListChecks,
    title: 'Monthly Checklists',
    description: 'Break any big goal into clear, achievable monthly tasks you can actually finish.',
  },
  {
    icon: Bell,
    title: 'Daily Nudges',
    description: 'Friendly reminders that keep you moving every single morning — without overwhelm.',
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp Reminders',
    description: 'Get gentle nudges delivered straight to the chats you already use every day.',
  },
  {
    icon: AppWindow,
    title: 'Browser Extension',
    description: 'Keep your goals in view while you browse with a lightweight Chrome companion.',
  },
  {
    icon: Smartphone,
    title: 'Mobile PWA',
    description: 'Install GoalDisturber on your phone and check in on your goals from anywhere.',
  },
  {
    icon: Globe,
    title: 'Public Goal Wall',
    description: 'Share your progress publicly and draw inspiration from what others are becoming.',
  },
  {
    icon: TrendingUp,
    title: 'Progress Tracking',
    description: 'See milestones, completion percentages, and momentum build up over time.',
  },
  {
    icon: Users,
    title: 'Community Accountability',
    description: 'Cheer others on and stay consistent with people who are chasing goals too.',
  },
]

export default function FeaturesPage() {
  return (
    <PublicPageShell>
      <div className="flex flex-col items-center gap-8 px-5 pb-10 pt-5 lg:px-6">
        <Navbar route="features" />

        <header className="mx-auto max-w-2xl text-center">
          <span className="font-headline text-label-lg uppercase tracking-[0.2em] text-electric-indigo">
            Features
          </span>
          <h1 className="mt-2 font-display text-display-lg-mobile leading-tight tracking-tight text-charcoal lg:text-display-lg">
            Everything you need to stay disturbed
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-pretty font-body text-body-md text-light-on-surface-variant">
            GoalDisturber turns ambition into a repeatable system of clear tasks, timely reminders,
            and community support.
          </p>
        </header>

        <div className="mx-auto grid w-full max-w-[980px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <article
                key={feature.title}
                className="group flex flex-col gap-3 rounded-lg border border-hairline bg-light-surface p-5 shadow-[0_14px_30px_-18px_rgba(36,33,69,0.3)] transition-all duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-1 hover:border-dashed-border"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-md bg-soft-lavender text-electric-indigo transition-transform duration-[220ms] group-hover:scale-110">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-title-md text-charcoal">{feature.title}</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {feature.description}
                </p>
              </article>
            )
          })}
        </div>

        <p className="mx-auto max-w-[980px] text-center font-body text-label-sm text-slate-muted">
          Some channels are planned integrations and may not be available yet.
        </p>
      </div>

      <div className="border-t border-hairline bg-light-surface px-5 py-7 lg:px-6">
        <Footer />
      </div>
    </PublicPageShell>
  )
}