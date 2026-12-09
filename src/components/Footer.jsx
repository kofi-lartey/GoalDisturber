import logo from '../assets/GoalDisturberLogo.png'
import { Link } from 'react-router-dom'

const footerLinks = [
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Goal Wall', to: '/goal-wall' },
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
  { label: 'Log in', to: '/login', accent: true },
]

export default function Footer() {
  return (
    <footer
      id="faqs"
      className="flex w-full flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5"
    >
      <div className="flex items-center gap-3">
        <Link to="/" className="inline-flex items-center gap-2.5" aria-label="GoalDisturber home">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-soft-lavender/60 ring-1 ring-electric-indigo/10">
            <img src={logo} alt="" aria-hidden="true" className="h-7 w-auto object-contain" />
          </span>
          <span className="font-headline text-label-lg font-semibold tracking-tight text-charcoal">
            Goal<span className="text-electric-indigo">Disturber</span>
          </span>
        </Link>
        <span className="hidden h-4 w-px bg-hairline sm:block" aria-hidden="true" />
        <span className="font-body text-label-sm text-light-on-surface-variant">
          © 2026. Stay disturbed until it&apos;s done.
        </span>
      </div>
      <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
        {footerLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={
              link.accent
                ? 'font-headline text-label-sm text-electric-indigo-hover hover:underline'
                : 'font-body text-label-sm text-light-on-surface-variant hover:text-charcoal'
            }
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  )
}
