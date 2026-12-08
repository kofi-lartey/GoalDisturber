import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp } from 'lucide-react'

const dotStatus = (month, activeMonthId) => {
  if (month.id === activeMonthId) return 'active'
  if (month.status === 'completed') return 'completed'
  return 'upcoming'
}

const dotClasses = {
  active:
    'w-7 h-7 rounded-full bg-electric-indigo text-light-on-primary font-headline flex items-center justify-center tabular-nums shadow-[0_4px_10px_rgba(91,75,255,0.4)]',
  completed:
    'w-7 h-7 rounded-full bg-mint-fill dark:bg-mint-fill/20 text-mint-text font-headline flex items-center justify-center tabular-nums',
  upcoming:
    'w-7 h-7 rounded-full bg-shell-surface dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-headline flex items-center justify-center tabular-nums',
}

export default function MiniMap({ months, activeMonthId, onJump }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const dropdownRef = useRef(null)
  const activeMonth = months.find(m => m.id === activeMonthId)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const renderDots = () => months.map((month) => {
    const status = dotStatus(month, activeMonthId)
    return (
      <button
        key={month.id}
        type="button"
        onClick={() => { onJump(month.id); setMobileOpen(false) }}
        aria-label={`Jump to month ${month.number}`}
        aria-current={status === 'active' ? 'true' : undefined}
        className={`${dotClasses[status]} transition-colors duration-state-change ease-out hover:bg-soft-lavender/40 dark:hover:bg-dark-primary`}
      >
        <span className="text-label-sm">{month.number}</span>
      </button>
    )
  })

  return (
    <>
      {/* Mobile dropdown */}
      <div className="lg:hidden" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-haspopup="listbox"
          aria-expanded={mobileOpen}
          aria-label={`Current: ${activeMonth?.title || 'Month'}. Open month navigator`}
          className="w-full flex items-center justify-between gap-3 rounded-xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 shadow-sm"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-electric-indigo text-light-on-primary font-headline text-sm tabular-nums">
              {activeMonth?.number || '?'}
            </span>
            <div className="min-w-0">
              <p className="truncate font-headline text-label-md text-charcoal dark:text-dark-on-surface">
                {activeMonth?.title.replace(/^Month\s+\d+\s*·\s*/, '') || 'Select month'}
              </p>
              <p className="truncate text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {activeMonth?.meta || ''}
              </p>
            </div>
          </div>
          <span className="shrink-0 text-electric-indigo">
            {mobileOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </span>
        </button>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="absolute z-50 mt-1 w-full max-h-64 overflow-y-auto rounded-xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface shadow-xl"
              role="listbox"
              aria-label="Month navigator"
            >
              <div className="p-2 flex flex-wrap gap-2 justify-center">
                {renderDots()}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop sidebar mini-map */}
      <aside
        aria-label="Month quick jump mini-map"
        className="hidden lg:flex flex-col items-center gap-gutter-sm sticky top-6 bg-light-surface dark:bg-dark-surface-variant border border-hairline dark:border-dark-outline rounded-full py-gutter-md px-2 shadow-[0_8px_20px_-6px_rgba(36,33,69,0.06)] dark:shadow-none"
      >
        {renderDots()}
      </aside>
    </>
  )
}

MiniMap.displayName = 'MiniMap'
