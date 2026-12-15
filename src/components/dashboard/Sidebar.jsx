import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { NAV_ROUTES, SIDEBAR_ORDER, resolveActiveHref, routeNameFromPath } from '../../config/nav'
import {
  PanelLeft, PanelLeftClose, LogOut, Settings, Globe, UserRound, X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import logo from '../../assets/GoalDisturberLogo.png'

const STORAGE = {
  unread: 'goal-disturber-unread-nudges',
  expanded: 'goal-disturber-sidebar-expanded',
}

function useUnreadCount() {
  const [count, setCount] = useState(() => {
    if (typeof window === 'undefined') return 0
    const raw = sessionStorage.getItem(STORAGE.unread)
    return raw ? Number(raw) || 0 : 0
  })
  useEffect(() => {
    const read = () => {
      const raw = sessionStorage.getItem(STORAGE.unread)
      setCount(raw ? Number(raw) || 0 : 0)
    }
    window.addEventListener('focus', read)
    window.addEventListener('popstate', read)
    return () => {
      window.removeEventListener('focus', read)
      window.removeEventListener('hashchange', read)
    }
  }, [])
  return count
}

/* Persisted expanded state — defaults to expanded */
function useExpandedState() {
  const [expanded, setExpanded] = useState(() => {
    if (typeof window === 'undefined') return true
    const stored = localStorage.getItem(STORAGE.expanded)
    return stored === null ? true : stored === 'true'
  })

  useEffect(() => {
    localStorage.setItem(STORAGE.expanded, String(expanded))
  }, [expanded])

  return [expanded, setExpanded]
}

const NAV_GROUPS = [
  { key: 'primary',  label: 'Main',      items: ['dashboard', 'goals', 'today', 'wall'] },
  { key: 'plan',     label: 'Planning',  items: ['curriculum', 'calendar'] },
  { key: 'disturb',  label: 'Nudges',    items: ['nudges', 'alerts'] },
  { key: 'social',   label: 'Social',    items: ['accountability', 'feed'] },
  { key: 'create',   label: 'Create',    items: ['newGoal'] },
]

const MOBILE_VISIBLE = ['dashboard', 'goals', 'curriculum', 'calendar', 'wall']

const spring = { type: 'spring', stiffness: 320, damping: 32 }
const WIDTH_EXPANDED = 240
const WIDTH_COLLAPSED = 88

function initials(name = '', nickname = '') {
  const source = name || nickname || ''
  return source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'U'
}

function Avatar({ user, size = 'md', className = '' }) {
  const url = user?.profileImage?.secureUrl
  const label = user?.fullName || user?.name || user?.nickname || 'User'
  const sizes = { sm: 'h-9 w-9 text-label-xs', md: 'h-9 w-9 text-label-sm', lg: 'h-10 w-10 text-label-sm' }
  return (
    <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft-lavender font-headline font-semibold text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary ${sizes[size] || sizes.md} ${className}`}>
      {url ? <img src={url} alt={label} className="h-full w-full object-cover" /> : initials(user?.fullName || user?.name, user?.nickname)}
    </span>
  )
}

export default function Sidebar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const name = routeNameFromPath(pathname)
  const { user, logout } = useAuth()
  const activeHref = resolveActiveHref(name)
  const unread = useUnreadCount()

  const [expanded, setExpanded] = useExpandedState()
  const [mobileOpen, setMobileOpen] = useState(false)
  const asideRef = useRef(null)

  const items = useMemo(
    () => SIDEBAR_ORDER.map((key) => ({ key, ...NAV_ROUTES[key] })),
    []
  )

  const mobileItems = items.filter((i) => MOBILE_VISIBLE.includes(i.key))

  const handleSignOut = async () => {
    await logout()
    setMobileOpen(false)
  }

  const handleBackToWebsite = () => {
    window.location.href = '/'
  }

  /* Mobile drawer: focus trap + scroll lock */
  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') { setMobileOpen(false); return }
      if (e.key !== 'Tab') return
      const focusables = asideRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (!focusables?.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen])

  /* Auto-close mobile drawer on route change */
  useEffect(() => { setMobileOpen(false) }, [name])

  return (
    <>
      {/* ─────────── Mobile top bar ─────────── */}
      <div className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-white/10 bg-electric-indigo px-3 dark:border-dark-outline dark:bg-dark-surface lg:hidden">
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white transition hover:bg-white/10 dark:text-dark-on-surface dark:hover:bg-white/5"
        >
          <PanelLeft className="h-5 w-5" />
        </button>
        <span className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-white/95 px-2 py-1.5 shadow-sm ring-1 ring-white/40 dark:bg-dark-primary-container dark:ring-dark-outline">
          <img src={logo} alt="" aria-hidden="true" className="block h-full w-auto max-w-[120px] object-contain" />
          <span className="pr-1 font-headline text-label-sm font-semibold tracking-tight text-charcoal dark:text-dark-on-surface">
            Goal<span className="text-electric-indigo dark:text-dark-primary">Disturber</span>
          </span>
        </span>
        <div className="ml-auto flex items-center gap-1">
          {mobileItems.slice(0, 3).map((item) => {
            const Icon = item.icon
            const isActive = item.href === activeHref
            return (
              <Link
                key={item.key}
                to={item.href}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition ${
                  isActive ? 'bg-white text-electric-indigo' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <Icon size={18} />
              </Link>
            )
          })}
        </div>
      </div>

      {/* ─────────── Desktop sidebar (expanded/collapsible) ─────────── */}
      <motion.aside
        aria-label="Primary navigation"
        animate={{ width: expanded ? WIDTH_EXPANDED : WIDTH_COLLAPSED }}
        initial={false}
        transition={spring}
        className="hidden shrink-0 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-hidden lg:bg-electric-indigo lg:dark:bg-dark-surface"
      >
        {/* Header: brand + toggle */}
        <div className="flex h-18 shrink-0 items-center justify-between border-b border-white/10 px-3 py-3 dark:border-dark-outline">
          <AnimatePresence mode="wait" initial={false}>
            {expanded ? (
              <Link to="/dashboard" key="brand">
                <motion.div
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.15 }}
                  className="flex min-w-0 items-center"
                >
                <span className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-white/95 px-2.5 py-1.5 shadow-sm ring-1 ring-white/40 dark:bg-dark-primary-container dark:ring-dark-outline">
                  <img src={logo} alt="" aria-hidden="true" className="h-full w-auto object-contain" />
                  <span className="pr-1 font-headline text-label-sm font-semibold tracking-tight text-charcoal dark:text-dark-on-surface">
                    Goal<span className="text-electric-indigo dark:text-dark-primary">Disturber</span>
                  </span>
                </span>
              </motion.div>
              </Link>
            ) : (
              <Link to="/dashboard" key="brand-icon" asChild>
                <motion.a
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.15 }}
                  className="mx-auto inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-white/95 p-1 shadow-sm ring-1 ring-white/40 dark:bg-dark-primary-container dark:ring-dark-outline"
                  aria-label="GoalDisturber home"
                  title="GoalDisturber"
                >
                  <img src={logo} alt="GoalDisturber" className="h-10 w-auto max-w-none object-contain object-left" />
                </motion.a>
              </Link>
            )}
          </AnimatePresence>

          {expanded && (
            <button
              onClick={() => setExpanded(false)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="ml-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/70 transition hover:bg-white/10 hover:text-white dark:text-dark-on-surface-variant dark:hover:bg-white/5 dark:hover:text-dark-on-surface"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {!expanded && (
          <button
            onClick={() => setExpanded(true)}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="mx-auto mt-2 inline-flex h-8 w-8 items-center justify-center rounded-md text-white/70 transition hover:bg-white/10 hover:text-white dark:text-dark-on-surface-variant dark:hover:bg-white/5 dark:hover:text-dark-on-surface"
          >
            <PanelLeft className="h-4 w-4" />
          </button>
        )}

        {/* Nav */}
        <nav
          aria-label="Sidebar navigation"
          className="flex flex-1 flex-col overflow-y-auto px-2 py-3"
        >
          {NAV_GROUPS.map((group, gi) => {
            const groupItems = group.items
              .map((key) => items.find((i) => i.key === key))
              .filter(Boolean)
            if (!groupItems.length) return null

            return (
              <div key={group.key} className="mb-1">
                {/* Group label (expanded) OR divider (collapsed) */}
                {expanded ? (
                  <div className="px-2.5 pb-1 pt-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-white/45 dark:text-dark-on-surface-variant/70">
                      {group.label}
                    </span>
                  </div>
                ) : (
                  gi > 0 && (
                    <div className="mx-auto my-2 h-px w-6 rounded-full bg-white/15 dark:bg-dark-outline" aria-hidden="true" />
                  )
                )}

                <div className="flex flex-col gap-0.5">
                  {groupItems.map((item) => {
                    const Icon = item.icon
                    const isActive = item.href === activeHref
                    const showDot = item.hasBadge && unread > 0

                    return (
                      <NavLink
                        key={item.key}
                        item={item}
                        Icon={Icon}
                        isActive={isActive}
                        showDot={showDot}
                        unread={unread}
                        expanded={expanded}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        {/* User footer */}
        <div className="shrink-0 border-t border-white/10 p-2 dark:border-dark-outline">
          <UserFooter
            user={user}
            expanded={expanded}
            onSignOut={handleSignOut}
            onBackToWebsite={handleBackToWebsite}
          />
        </div>
      </motion.aside>

      {/* ─────────── Mobile drawer ─────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              key="drawer"
              ref={asideRef}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={spring}
              className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col bg-electric-indigo shadow-2xl dark:bg-dark-surface lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 dark:border-dark-outline">
                <div className="inline-flex items-center gap-2 rounded-xl bg-white/95 px-2.5 py-1.5 shadow-sm ring-1 ring-white/40 dark:bg-dark-primary-container dark:ring-dark-outline">
                  <img src={logo} alt="" aria-hidden="true" className="h-7 w-auto object-contain" />
                  <span className="font-headline text-label-sm font-semibold tracking-tight text-charcoal dark:text-dark-on-surface">
                    Goal<span className="text-electric-indigo dark:text-dark-primary">Disturber</span>
                  </span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white dark:text-dark-on-surface-variant dark:hover:bg-white/5 dark:hover:text-dark-on-surface"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav aria-label="Sidebar navigation" className="flex-1 overflow-y-auto p-3">
                {NAV_GROUPS.map((group) => {
                  const groupItems = group.items
                    .map((key) => items.find((i) => i.key === key))
                    .filter(Boolean)
                  if (!groupItems.length) return null
                  return (
                    <div key={group.key} className="mb-3">
                      <div className="px-2.5 pb-1 pt-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-white/45 dark:text-dark-on-surface-variant/70">
                          {group.label}
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        {groupItems.map((item) => {
                          const Icon = item.icon
                          const isActive = item.href === activeHref
                          const showDot = item.hasBadge && unread > 0
                          return (
                            <Link
                              key={item.key}
                              to={item.href}
                              aria-current={isActive ? 'page' : undefined}
                              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-label-sm font-medium ${
                                isActive
                                  ? 'bg-white text-electric-indigo dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                                  : 'text-white/80 hover:bg-white/10 hover:text-white dark:text-dark-on-surface-variant dark:hover:bg-white/5 dark:hover:text-dark-on-surface'
                              }`}
                            >
                              <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                              <span>{item.label}</span>
                              {showDot && (
                                <span
                                  className={`ml-auto h-2 w-2 rounded-full bg-notification-dot ${
                                    isActive ? 'ring-2 ring-white dark:ring-dark-primary-container' : 'ring-2 ring-electric-indigo dark:ring-dark-surface'
                                  }`}
                                  role="status"
                                  aria-label={`${unread} unread nudges`}
                                />
                              )}
                            </Link>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </nav>

              <div className="border-t border-white/10 p-3 dark:border-dark-outline">
                <div className="mb-2 flex items-center gap-2.5 rounded-lg px-2 py-2">
                  <Avatar user={user} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-label-sm font-medium text-white">
                      {user?.fullName || user?.name || user?.nickname || 'User'}
                    </p>
                    <p className="truncate text-label-xs text-white/50">
                      {user?.email || 'user@example.com'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <DrawerAction icon={Settings} label="Settings" href="/settings" />
                  <DrawerAction icon={Globe} label="Back to website" onClick={handleBackToWebsite} />
                  <DrawerAction icon={LogOut} label="Sign out" onClick={handleSignOut} danger />
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

/* ─────────── Nav link (adapts to expanded/collapsed) ─────────── */
function NavLink({ item, Icon, isActive, showDot, unread, expanded }) {
  return (
    <Link
      to={item.href}
      aria-current={isActive ? 'page' : undefined}
      aria-label={expanded ? undefined : item.label}
      title={expanded ? undefined : item.label}
      className={`group relative flex items-center rounded-lg transition-colors ${
        expanded ? 'gap-3 px-3 py-2' : 'mx-auto h-10 w-10 justify-center'
      } ${
        isActive
          ? 'bg-white text-electric-indigo shadow-[var(--shadow-badge)] dark:bg-dark-primary-container dark:text-dark-on-primary-container'
          : 'text-white/80 hover:bg-white/10 hover:text-white dark:text-dark-on-surface-variant dark:hover:bg-white/5 dark:hover:text-dark-on-surface'
      }`}
    >
      {isActive && (
        <motion.span
          layoutId="sidebar-active"
          className="absolute inset-0 -z-10 rounded-lg bg-white dark:bg-dark-primary-container"
          transition={spring}
        />
      )}

      <Icon
        size={18}
        strokeWidth={isActive ? 2.2 : 1.8}
        aria-hidden="true"
        className="shrink-0"
      />

      {/* Label (only when expanded) */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.span
            key="label"
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: 0.12 }}
            className="flex-1 truncate whitespace-nowrap text-label-sm font-medium"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      {showDot && (
        <span
          className={`shrink-0 rounded-full bg-notification-dot ring-2 ${
            isActive ? 'ring-white dark:ring-dark-primary-container' : 'ring-electric-indigo dark:ring-dark-surface'
          } ${expanded ? 'h-2 w-2' : 'absolute right-1 top-1 h-2 w-2'}`}
          role="status"
          aria-label={`${unread} unread nudges`}
        />
      )}

      {/* Flyout tooltip when collapsed */}
      {!expanded && (
        <span
          role="tooltip"
          className="
            pointer-events-none absolute left-full top-1/2 ml-3 z-50 -translate-y-1/2
            whitespace-nowrap rounded-md bg-charcoal px-2.5 py-1.5 font-headline text-label-xs font-medium text-white
            opacity-0 shadow-xl transition-opacity duration-150
            group-hover:opacity-100 group-focus-visible:opacity-100
            dark:bg-dark-on-surface dark:text-charcoal
          "
        >
          {item.label}
          {showDot && (
            <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-notification-dot align-middle" />
          )}
        </span>
      )}
    </Link>
  )
}

/* ─────────── User footer (adapts to expanded/collapsed) ─────────── */
function UserFooter({ user, expanded, onSignOut, onBackToWebsite }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {expanded ? (
        <motion.div
          key="expanded"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.15 }}
        >
          {/* User info */}
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
            <Avatar user={user} size="md" />
            <div className="min-w-0">
              <p className="truncate font-headline text-label-sm font-medium text-white dark:text-dark-on-surface">
                {user?.fullName || user?.name || user?.nickname || 'User'}
              </p>
              <p className="truncate text-label-xs text-white/50 dark:text-dark-on-surface-variant">
                {user?.email || 'user@example.com'}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-1 flex flex-col gap-0.5">
            <SidebarAction icon={Settings} label="Settings" href="/settings" />
            <SidebarAction icon={Globe} label="Back to website" onClick={onBackToWebsite} />
            <SidebarAction icon={LogOut} label="Sign out" onClick={onSignOut} danger />
          </div>
        </motion.div>
      ) : (
        <motion.button
          key="collapsed"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.15 }}
          onClick={() => { /* drawer not needed; could open popover */ }}
          aria-label={`Account: ${user?.fullName || user?.name || user?.nickname || 'User'}`}
          title={user?.fullName || user?.name || user?.nickname || 'User'}
          className="mx-auto inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-soft-lavender font-headline text-label-sm font-semibold text-electric-indigo transition hover:ring-2 hover:ring-white/40 dark:bg-dark-primary-container dark:text-dark-primary dark:hover:ring-dark-primary/40"
        >
          {user?.profileImage?.secureUrl ? <img src={user.profileImage.secureUrl} alt={user?.fullName || user?.name || 'User'} className="h-full w-full object-cover" /> : initials(user?.fullName || user?.name, user?.nickname)}
        </motion.button>
      )}
    </AnimatePresence>
  )
}

function SidebarAction({ icon: Icon, label, href, onClick, danger = false }) {
  const cls = `flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-label-sm font-medium transition ${
    danger
      ? 'text-white/70 hover:bg-red-500/20 hover:text-red-300 dark:text-dark-on-surface-variant dark:hover:bg-red-500/15 dark:hover:text-red-300'
      : 'text-white/70 hover:bg-white/10 hover:text-white dark:text-dark-on-surface-variant dark:hover:bg-white/5 dark:hover:text-dark-on-surface'
  }`
  return href
    ? <Link to={href} className={cls}><Icon size={16} strokeWidth={1.8} /><span>{label}</span></Link>
    : <button onClick={onClick} type="button" className={cls}><Icon size={16} strokeWidth={1.8} /><span>{label}</span></button>
}

function DrawerAction({ icon: Icon, label, href, onClick, danger = false }) {
  const cls = `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-label-sm font-medium ${
    danger
      ? 'text-white/80 hover:bg-red-500/20 hover:text-red-300 dark:text-dark-on-surface-variant dark:hover:bg-red-500/15 dark:hover:text-red-300'
      : 'text-white/80 hover:bg-white/10 hover:text-white dark:text-dark-on-surface-variant dark:hover:bg-white/5 dark:hover:text-dark-on-surface'
  }`
  return href
    ? <Link to={href} className={cls}><Icon size={18} strokeWidth={1.8} /><span>{label}</span></Link>
    : <button onClick={onClick} type="button" className={cls}><Icon size={18} strokeWidth={1.8} /><span>{label}</span></button>
}