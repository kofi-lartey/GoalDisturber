import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation, Link, useNavigate } from 'react-router-dom'
import { Button, Input } from '../ui'
import ThemeToggle from '../dashboard/ThemeToggle'
import logo from '../../assets/GoalDisturberLogo.png'
import {
  LayoutDashboard, CalendarCheck, Earth, Network, Bell, Settings,
  Download, Plus, LogOut, UserRound, ChevronDown, Command,
} from 'lucide-react'
import { NAV_ROUTES, resolveActiveHref, routeNameFromPath } from '../../config/nav'
import { useAuth } from '../../context/AuthContext'

const PRIMARY = ['dashboard', 'today', 'wall', 'integrations']

const spring = { type: 'spring', stiffness: 320, damping: 28 }

export default function TopNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const name = routeNameFromPath(pathname)
  const activeHref = resolveActiveHref(name)
  const [menuOpen, setMenuOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const menuRef = useRef(null)
  const moreRef = useRef(null)
  const avatarUrl = user?.profileImage?.secureUrl
  const userLabel = user?.fullName || user?.name || user?.nickname || 'User'

  useEffect(() => {
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
      if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false)
    }
    const onKey = (e) => { if (e.key === 'Escape') { setMenuOpen(false); setMoreOpen(false) } }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <header
      className="
        sticky top-0 z-40 w-full border-b border-hairline bg-shell-surface/95 backdrop-blur-xl
        dark:border-dark-outline dark:bg-dark-surface-variant/95
      "
    >
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-2.5 lg:px-8">

        <Link to="/dashboard" className="inline-flex items-center gap-2 lg:hidden" aria-label="GoalDisturber home">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-soft-lavender/60 ring-1 ring-electric-indigo/10">
            <img src={logo} alt="" aria-hidden="true" className="h-7 w-auto object-contain" />
          </span>
          <span className="font-headline text-label-sm font-semibold tracking-tight text-charcoal dark:text-dark-on-surface">
            Goal<span className="text-electric-indigo">Disturber</span>
          </span>
        </Link>

        <nav aria-label="Primary top navigation" className="flex items-center gap-4 lg:gap-6">
          {PRIMARY.map((key) => {
            const item = NAV_ROUTES[key]
            const isActive = item.href === activeHref
            const Icon = item.icon
            return (
              <Link
                key={key}
                to={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`
                  relative inline-flex items-center gap-1.5 pb-1.5 text-label-sm transition-colors
                  ${isActive
                    ? 'font-headline text-charcoal dark:text-dark-on-surface'
                    : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'}
                `}
              >
                <Icon size={14} strokeWidth={isActive ? 2.2 : 1.8} aria-hidden="true" />
                <span className="hidden whitespace-nowrap sm:inline">{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="topnav-underline"
                    className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-charcoal dark:bg-dark-on-surface"
                    transition={spring}
                  />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="order-last w-full lg:order-none lg:ml-2 lg:w-auto lg:flex-1 lg:max-w-xs">
          <Input
            variant="search"
            icon="search"
            placeholder="Search or type a command"
            aria-label="Search or type a command"
            className="w-full"
            trailing={
              <kbd className="hidden items-center gap-0.5 rounded border border-hairline px-1 py-0.5 font-mono text-[10px] text-light-on-surface-variant sm:inline-flex dark:border-dark-outline dark:text-dark-on-surface-variant">
                <Command className="h-2.5 w-2.5" /> K
              </kbd>
            }
          />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <ThemeToggle />

          <IconLink href="/alerts" label="Notifications" icon={Bell} />

          <div className="relative" ref={moreRef}>
            <button
              onClick={() => setMoreOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={moreOpen}
              aria-label="More options"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-light-on-surface-variant transition hover:bg-black/5 hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:bg-white/5"
            >
              <Settings size={16} />
            </button>
            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={spring}
                  className="absolute right-0 top-full z-50 mt-1 w-48 overflow-hidden rounded-xl border border-hairline bg-light-surface py-1 shadow-xl dark:border-dark-outline dark:bg-dark-surface"
                >
                  <MenuItem icon={Settings} href="/settings">Settings</MenuItem>
                  <MenuItem icon={Download} href="/integrations">Export data</MenuItem>
                  <MenuItem icon={Network} href="/integrations">Integrations</MenuItem>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Button
            variant="primary"
            onClick={() => navigate('/describe')}
            className="ml-1 hidden gap-1.5 sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden md:inline">New goal</span>
          </Button>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Open user menu"
              className="ml-1 inline-flex items-center gap-1.5 rounded-full p-1 pr-2 transition hover:bg-black/5 dark:hover:bg-white/5"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-soft-lavender text-electric-indigo">
                {avatarUrl ? <img src={avatarUrl} alt={userLabel} className="h-full w-full object-cover" /> : <UserRound size={14} />}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={spring}
                  className="absolute right-0 top-full z-50 mt-1 w-48 overflow-hidden rounded-xl border border-hairline bg-light-surface py-1 shadow-xl dark:border-dark-outline dark:bg-dark-surface"
                >
                  <MenuItem icon={UserRound} href="/account">Account</MenuItem>
                  <MenuItem icon={UserRound} href="/profile">Accountability</MenuItem>
                  <div className="my-1 border-t border-hairline dark:border-dark-outline" />
                  <MenuItem icon={LogOut} onClick={() => { /* signOut() */ }}>Sign out</MenuItem>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}

function IconLink({ href, label, icon: Icon }) {
  return (
    <Link
      to={href}
      aria-label={label}
      title={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-light-on-surface-variant transition hover:bg-black/5 hover:text-charcoal dark:text-dark-on-surface-variant dark:hover:bg-white/5"
    >
      <Icon size={16} />
    </Link>
  )
}

function MenuItem({ icon: Icon, href, onClick, children }) {
  const content = (
    <>
      <Icon size={14} className="text-light-on-surface-variant dark:text-dark-on-surface-variant" />
      <span>{children}</span>
    </>
  )
  const cls = 'flex w-full items-center gap-2 px-3 py-2 text-left text-label-sm text-charcoal transition hover:bg-electric-indigo/5 dark:text-dark-on-surface'

  return href
    ? <Link to={href} role="menuitem" className={cls}>{content}</Link>
    : <button onClick={onClick} role="menuitem" className={cls}>{content}</button>
  }