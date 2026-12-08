import logo from '../assets/GoalDisturberLogo.png'

const footerLinks = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Goal Wall', href: '#goal-wall' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Terms', href: '#terms' },
  { label: 'Log in', href: '#login', accent: true },
]

export default function Footer() {
  return (
    <footer
      id="faqs"
      className="flex w-full flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5"
    >
      <div className="flex items-center gap-3">
        <a href="#top" className="inline-flex items-center gap-2.5" aria-label="GoalDisturber home">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-soft-lavender/60 ring-1 ring-electric-indigo/10">
            <img src={logo} alt="" aria-hidden="true" className="h-7 w-auto object-contain" />
          </span>
          <span className="font-headline text-label-lg font-semibold tracking-tight text-charcoal">
            Goal<span className="text-electric-indigo">Disturber</span>
          </span>
        </a>
        <span className="hidden h-4 w-px bg-hairline sm:block" aria-hidden="true" />
        <span className="font-body text-label-sm text-light-on-surface-variant">
          © 2026. Stay disturbed until it&apos;s done.
        </span>
      </div>
      <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
        {footerLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className={
              link.accent
                ? 'font-headline text-label-sm text-electric-indigo-hover hover:underline'
                : 'font-body text-label-sm text-light-on-surface-variant hover:text-charcoal'
            }
          >
            {link.label}
          </a>
        ))}
      </nav>
    </footer>
  )
}
