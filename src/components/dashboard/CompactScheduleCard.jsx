import { forwardRef } from 'react'
import { Button, IconButton } from '../ui'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'

const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export const CompactScheduleCard = forwardRef(
  ({ month, year, currentDate, onDateChange, onPrevWeek, onNextWeek, timeSlots, className = '' }, ref) => {
    const getWeekDates = (date) => {
      const d = new Date(date)
      const day = d.getDay()
      const diff = d.getDate() - day + (day === 0 ? -6 : 1)
      const monday = new Date(d.setDate(diff))
      const week = []
      for (let i = 0; i < 7; i++) {
        const dayDate = new Date(monday)
        dayDate.setDate(monday.getDate() + i)
        week.push(dayDate)
      }
      return week
    }

    const weekDates = getWeekDates(currentDate)

    return (
      <article ref={ref} className={`bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline rounded-lg p-4 shadow-[var(--shadow-card)] flex flex-col gap-3 ${className}`}>
        <header className="flex items-center justify-between gap-2">
          <h3 className="font-headline text-headline-sm text-charcoal dark:text-dark-on-surface tabular-nums">{month} {year}</h3>
          <div className="flex items-center gap-1">
            <Button variant="icon" size="sm" aria-label="Previous week" onClick={onPrevWeek}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="icon" size="sm" aria-label="Next week" onClick={onNextWeek}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </header>

        <div className="overflow-x-auto pb-1">
          <div className="grid grid-cols-7 gap-1 text-center min-w-max">
            {weekDates.map((date, index) => {
              const isToday = date.toDateString() === currentDate.toDateString()
              const dayNumber = date.getDate()

              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  aria-pressed={isToday}
                  onClick={() => onDateChange?.(date)}
                  className={`flex flex-col items-center gap-0.5 py-1 px-1.5 rounded snap-center transition-colors duration-120 ease-out ${
                    isToday
                      ? 'bg-electric-indigo text-light-on-primary shadow-[var(--shadow-focus)]'
                      : 'hover:bg-shell-surface dark:hover:bg-dark-surface-variant'
                  }`}
                >
                  <span className={`text-label-xs ${isToday ? 'font-headline text-electric-indigo-hover' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
                    {days[index]}
                  </span>
                  <span className={`w-6 h-6 flex items-center justify-center rounded-full text-label-sm ${isToday ? 'bg-electric-indigo text-light-on-primary' : 'text-charcoal dark:text-dark-on-surface'}`}>
                    {dayNumber}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {timeSlots.map((slot, index) => (
            <div key={index} className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="font-body text-label-xs text-charcoal dark:text-dark-on-surface tabular-nums whitespace-nowrap">{slot.time}</span>
                <span className="flex-1 h-0 border-b border-dotted border-dashed-border" aria-hidden="true" />
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded bg-shell-surface dark:bg-dark-surface-variant border border-hairline dark:border-dark-outline text-charcoal dark:text-dark-on-surface flex items-center justify-center shrink-0">
                    <slot.icon size={14} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-headline text-title-xs text-charcoal dark:text-dark-on-surface truncate">{slot.title}</p>
                    <p className="font-body text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">{slot.subtitle}</p>
                  </div>
                </div>
                <IconButton icon={MoreHorizontal} size="sm" ariaLabel={`${slot.title} options`} onClick={slot.onMenuClick} />
              </div>
            </div>
          ))}
        </div>
      </article>
    )
  }
)

CompactScheduleCard.displayName = 'CompactScheduleCard'