import { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import logo from '../assets/GoalDisturberLogo.png'

const navLinks = [
  { key: 'how-it-works', label: 'How It Works', to: '/how-it-works' },
  { key: 'goal-wall', label: 'Goal Wall', to: '/goal-wall' },
  { key: 'features', label: 'Features', to: '/features' },
  { key: 'faqs', label: 'FAQs', to: '/faqs' },
]

function activeKey(route) {
  if (route === 'features') return 'features'
  if (route === 'faqs') return 'faqs'
  if (route === 'goal-wall') return 'goal-wall'
  if (route === 'how-it-works') return 'how-it-works'
  return 'how-it-works'
}

export default function Navbar({ route = 'home' }) {
  const active = activeKey(route)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setOpen(false) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="relative w-full max-w-[920px] rounded-2xl border border-hairline/80 bg-white/90 px-4 py-2.5 shadow-[0_10px_30px_-14px_rgba(36,33,69,0.22)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <Link to="/" className="group inline-flex items-center gap-2.5 rounded-xl transition-transform duration-200 hover:-translate-y-0.5" aria-label="GoalDisturber home">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-soft-lavender/60 ring-1 ring-electric-indigo/10 shadow-[0_4px_12px_-8px_rgba(91,75,255,0.35)] transition-all duration-200 group-hover:bg-soft-lavender/80">
            <img src={logo} alt="" aria-hidden="true" className="block h-8 w-auto object-contain" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-headline text-[1.05rem] font-semibold tracking-tight text-charcoal">
              Goal<span className="text-electric-indigo">Disturber</span>
            </span>
            <span className="mt-0.5 font-body text-[10px] font-medium tracking-[0.14em] text-slate-muted uppercase">
              gentle nudges
            </span>
          </span>
        </Link>

        <nav aria-label="Public site navigation" className="hidden items-center gap-1.5 md:flex">
          {navLinks.map((link) => {
            const isActive = link.key === active
            return (
              <Link
                key={link.key}
                to={link.to}
                className={`relative rounded-full px-3 py-1.5 font-body text-label-lg transition-all duration-150 ease-out ${
                  isActive
                    ? 'bg-soft-lavender/70 text-charcoal shadow-[inset_0_0_0_1px_rgba(91,75,255,0.10)]'
                    : 'text-light-on-surface-variant hover:bg-surface-tint hover:text-charcoal'
                }`}
              >
                <span className="whitespace-nowrap">{link.label}</span>
                {isActive && (
                  <span
                    className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-electric-indigo"
                    aria-hidden="true"
                  />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/login"
            className="rounded-full px-4 py-2 font-headline text-label-lg text-charcoal transition-all duration-150 ease-out hover:bg-surface-tint hover:text-electric-indigo"
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="rounded-full bg-electric-indigo px-4 py-2 font-headline text-label-lg text-light-on-primary shadow-[0_8px_18px_-8px_rgba(91,75,255,0.55)] transition-all duration-150 ease-out hover:-translate-y-0.5 hover:bg-slate-navy hover:shadow-[0_12px_22px_-10px_rgba(36,33,69,0.45)]"
          >
            Start Free
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-surface-tint/60 text-charcoal transition-colors hover:bg-soft-lavender/60 hover:text-electric-indigo md:hidden"
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="mt-3 border-t border-hairline/80 pt-3 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive = link.key === active
              return (
                <Link
                  key={link.key}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-3 py-2.5 font-body text-body-md transition-colors ${
                    isActive
                      ? 'bg-soft-lavender/70 text-charcoal'
                      : 'text-light-on-surface-variant hover:bg-surface-tint hover:text-charcoal'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-hairline/80 pt-3">
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center rounded-xl border border-hairline bg-white px-4 py-2.5 font-headline text-label-lg text-charcoal transition-colors hover:bg-surface-tint"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center rounded-xl bg-electric-indigo px-4 py-2.5 font-headline text-label-lg text-light-on-primary shadow-[0_8px_18px_-8px_rgba(91,75,255,0.55)] transition-colors hover:bg-slate-navy"
            >
              Start Free
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
