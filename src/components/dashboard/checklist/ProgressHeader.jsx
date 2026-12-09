import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'

export default function ProgressHeader({ goal, monthId, onJump }) {
  const circumference = 2 * Math.PI * 26
  const offset = circumference * (1 - goal.progress / 100)

  return (
    <section className="bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-xl p-4 sm:p-5 lg:p-gutter-lg shadow-[0_8px_24px_-6px_rgba(36,33,69,0.06)] dark:shadow-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 lg:gap-gutter-md min-w-0 w-full">
      <div className="flex items-center gap-3 sm:gap-4 lg:gap-gutter-lg w-full sm:w-auto min-w-0">
        <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center">
          <svg className="w-14 h-14 sm:w-16 sm:h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="26" fill="none" stroke="var(--color-light-primary-container)" strokeWidth="5.5" />
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke="var(--color-electric-indigo)"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeDasharray="163.36"
              strokeDashoffset={offset}
              className="transition-[stroke-dashoffset] duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)]"
            />
          </svg>
          <span className="absolute font-headline text-title-sm sm:text-title-md text-charcoal dark:text-dark-on-surface tabular-nums">
            {goal.progress}%
          </span>
        </div>
        <div className="flex flex-col gap-1 sm:gap-gutter-xs min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-gutter-sm">
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-charcoal dark:text-dark-on-surface truncate">{goal.title}</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-soft-lavender dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-headline text-label-xs sm:text-label-sm shrink-0">
              <span className="text-label-xs sm:text-label-sm">{goal.badge}</span>
            </span>
          </div>
          <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {goal.meta}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          onJump(monthId)
        }}
        className="inline-flex items-center gap-2 sm:gap-gutter-xs px-4 py-2 sm:px-5 sm:py-2.5 rounded-full bg-electric-indigo hover:bg-electric-indigo-hover dark:hover:bg-dark-primary-hover text-light-on-primary font-headline text-label-sm sm:text-label-lg shadow-[0_8px_18px_-6px_rgba(91,75,255,0.35)] shrink-0 self-start sm:self-auto"
      >
        <span className="hidden sm:inline whitespace-nowrap">Jump to this month</span>
        <span className="sm:hidden" aria-hidden="true">Jump</span>
        <motion.div
          initial={{ y: 0 }}
          animate={{ y: 4 }}
          transition={{ duration: 0.35, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        >
          <ArrowDown size={16} sm:size={18} />
        </motion.div>
      </button>
    </section>
  )
}

ProgressHeader.displayName = 'ProgressHeader'
