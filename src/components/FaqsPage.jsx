import { useMemo, useState } from 'react'
import { Search, ChevronDown, HelpCircle, LifeBuoy, ArrowRight } from 'lucide-react'
import Navbar from './Navbar'
import Footer from './Footer'
import { Link } from 'react-router-dom'
import PublicPageShell from './PublicPageShell'

const faqs = [
  {
    question: 'What is GoalDisturber?',
    answer:
      'GoalDisturber is a goal accountability app. You turn any goal into a monthly checklist, and we remind you — on WhatsApp, your browser, and your phone — until it is done.',
  },
  {
    question: 'How does GoalDisturber remind me?',
    answer:
      'You choose the channels that suit you: daily WhatsApp nudges, a browser extension, or the mobile PWA. Reminders are gentle and designed to build consistency without overwhelm.',
  },
  {
    question: 'What kinds of goals can I set?',
    answer:
      'Anything you want to achieve — learning a skill, shipping a project, passing exams, writing a book, or building a habit. If it can be broken into monthly tasks, it belongs here.',
  },
  {
    question: 'How does the Goal Wall work?',
    answer:
      'The Goal Wall is a public space where members share their goals and progress. You can post updates, see milestones and completion percentages, and cheer other people on.',
  },
  {
    question: 'Is GoalDisturber free?',
    answer:
      'You can start for free. This site is a frontend preview, so account creation and billing are placeholder actions and are not connected to a live backend yet.',
  },
  {
    question: 'Which platforms are supported?',
    answer:
      'The planned channels are WhatsApp, a Chrome web extension, a mobile PWA, and the public Goal Wall. Some integrations may not be available yet.',
  },
  {
    question: 'Do I need to install anything?',
    answer:
      'No installation is required to get started. The mobile PWA can optionally be installed on your phone, and the Chrome extension is available for desktop users.',
  },
  {
    question: 'Can I keep my goals private?',
    answer:
      'Privacy controls are planned so you can choose whether a goal appears on the public Goal Wall or stays visible only to you.',
  },
]

export default function FaqsPage() {
  const [open, setOpen] = useState(faqs[0].question)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return faqs
    return faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(q) || faq.answer.toLowerCase().includes(q),
    )
  }, [query])

  const toggle = (question) => setOpen((current) => (current === question ? null : question))

  return (
    <PublicPageShell>
      <div className="flex flex-col items-center gap-8 px-5 pb-12 pt-5 lg:px-6">
        <Navbar route="faqs" />

        <div className="mx-auto grid w-full max-w-[980px] gap-8 lg:grid-cols-[300px_1fr] lg:gap-10">
          {/* Intro + search */}
          <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-hairline bg-light-surface px-3 py-1 font-headline text-label-sm uppercase tracking-[0.2em] text-electric-indigo shadow-sm">
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              FAQs
            </span>
            <h1 className="font-display text-display-lg-mobile leading-tight tracking-tight text-charcoal lg:text-headline-lg">
              Frequently asked questions
            </h1>
            <p className="text-pretty font-body text-body-md text-light-on-surface-variant">
              Everything you might want to know about setting goals and staying accountable with
              GoalDisturber.
            </p>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search questions…"
                aria-label="Search frequently asked questions"
                className="w-full rounded-md border border-hairline bg-light-surface py-2.5 pl-9 pr-3 font-body text-body-sm text-charcoal shadow-sm outline-none transition-colors duration-[120ms] ease-out placeholder:text-slate-muted focus:border-electric-indigo"
              />
            </div>

            <div className="rounded-lg border border-hairline bg-soft-lavender/60 p-4">
              <div className="flex items-center gap-2 text-electric-indigo">
                <LifeBuoy className="h-5 w-5" aria-hidden="true" />
                <span className="font-headline text-title-md text-charcoal">Still have questions?</span>
              </div>
              <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
                Start your first goal and see GoalDisturber in action.
              </p>
              <Link
                to="/signup"
                className="mt-3 inline-flex items-center gap-1.5 rounded bg-electric-indigo px-3 py-1.5 font-headline text-label-lg text-light-on-primary shadow-[0_6px_14px_-4px_rgba(91,75,255,0.45)] transition-colors duration-[120ms] ease-out hover:bg-slate-navy"
              >
                Get Started
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          {/* Accordion */}
          <div className="flex flex-col gap-3">
            {filtered.length === 0 && (
              <div className="rounded-lg border border-dashed border-dashed-border bg-light-surface p-8 text-center">
                <p className="font-headline text-title-md text-charcoal">No matching questions</p>
                <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
                  Try a different search term.
                </p>
              </div>
            )}

            {filtered.map((faq) => {
              const isOpen = open === faq.question
              return (
                <div
                  key={faq.question}
                  className={`overflow-hidden rounded-lg border bg-light-surface transition-all duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] ${
                    isOpen
                      ? 'border-electric-indigo shadow-[0_18px_40px_-20px_rgba(91,75,255,0.5)]'
                      : 'border-hairline shadow-[0_10px_24px_-16px_rgba(36,33,69,0.3)] hover:border-dashed-border'
                  }`}
                >
                  <h2>
                    <button
                      type="button"
                      onClick={() => toggle(faq.question)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-3 px-4 py-4 text-left"
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors duration-[220ms] ${
                          isOpen
                            ? 'bg-electric-indigo text-light-on-primary'
                            : 'bg-soft-lavender text-electric-indigo'
                        }`}
                      >
                        <HelpCircle className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="flex-1 font-headline text-title-md text-charcoal">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-electric-indigo transition-transform duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h2>
                  <div
                    className={`grid transition-all duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-4 pb-4 pl-[60px] font-body text-body-md text-light-on-surface-variant">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-hairline bg-light-surface px-5 py-7 lg:px-6">
        <Footer />
      </div>
    </PublicPageShell>
  )
}