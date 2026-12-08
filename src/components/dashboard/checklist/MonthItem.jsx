import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight, CheckCircle2, Clock3, Sparkles } from 'lucide-react'

export const MonthItem = forwardRef(
  ({ month, isActive, isCompleted, onSelect }, ref) => {
    return (
      <motion.article
        layout
        ref={ref}
        id={month.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="group overflow-hidden rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface shadow-[0_10px_28px_-12px_rgba(36,33,69,0.18)] dark:shadow-none min-h-[200px] sm:min-h-[220px] flex flex-col"
      >
        <button type="button" onClick={onSelect} aria-label={`Open ${month.title}`} className="w-full h-full text-left flex flex-col">
          <div className="relative aspect-[16/10] overflow-hidden bg-slate-navy flex-shrink-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_22%,rgba(255,255,255,.22),transparent_18%),linear-gradient(135deg,#242145_0%,#5b4bff_58%,#9a95ff_100%)]" />
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
            <div className="absolute left-3 top-3 sm:left-4 sm:top-4 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/25 bg-white/15 text-base sm:text-lg font-headline text-white backdrop-blur-md">{month.number}</div>
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-label-xs font-headline text-slate-navy backdrop-blur">
                {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5 text-mint-text" /> : isActive ? <Sparkles className="h-3.5 w-3.5 text-electric-indigo" /> : <Clock3 className="h-3.5 w-3.5 text-slate-muted" />}
                {isCompleted ? 'Completed' : isActive ? 'This month' : 'Coming soon'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:gap-3 p-3 sm:p-4 lg:p-5 flex-1 flex flex-col justify-between">
            <div className="min-h-[60px]">
              <p className="mb-1 text-label-xs font-headline uppercase tracking-wider text-electric-indigo">Month {month.number}</p>
              <h2 className="font-headline text-title-sm sm:text-title-md text-charcoal dark:text-dark-on-surface leading-snug line-clamp-2">{month.title.replace(/^Month\s+\d+\s*·\s*/, '')}</h2>
            </div>
            <p className="min-h-[40px] font-body text-label-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-3">{month.description || month.meta}</p>
            <div className="flex items-center justify-between border-t border-hairline dark:border-dark-outline pt-3 mt-auto">
              <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate pr-2">{month.meta}</span>
              <span className="inline-flex items-center gap-1 font-headline text-label-sm text-electric-indigo shrink-0">Open <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </div>
          </div>
        </button>
      </motion.article>
    )
  }
)

MonthItem.displayName = 'MonthItem'
