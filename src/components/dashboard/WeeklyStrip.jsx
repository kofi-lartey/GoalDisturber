import { forwardRef } from 'react'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const WeeklyStrip = forwardRef(({
  currentDate = new Date('2026-12-04'),
  onDateChange,
  className = '',
  ...props
}, ref) => {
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
    <div 
      ref={ref} 
      className={`overflow-x-auto snap-x lg:overflow-visible lg:snap-none ${className}`}
      {...props}
    >
      <div className="grid grid-cols-7 gap-0.5 text-center tabular-nums min-w-max lg:min-w-0 lg:grid lg:flex-none snap-none">
        {weekDates.map((date, index) => {
          const isToday = date.toDateString() === currentDate.toDateString()
          const dayName = days[index]
          const dayNumber = date.getDate()

          return (
            <button
              key={date.toISOString()}
              type="button"
              aria-pressed={isToday}
              onClick={() => onDateChange?.(date)}
              className={`flex flex-col items-center gap-0.5 py-0.5 px-1 rounded snap-center lg:snap-none transition-colors duration-120 ease-out ${
                isToday
                  ? 'bg-electric-indigo text-light-on-primary shadow-[var(--shadow-focus)]'
                  : 'hover:bg-shell-surface dark:hover:bg-dark-surface-variant'
              }`}
            >
              <span className={`text-label-sm ${isToday ? 'font-headline text-electric-indigo-hover' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
                {dayName}
              </span>
              <span className={`w-6 h-6 flex items-center justify-center rounded-full text-label-lg ${isToday ? 'bg-electric-indigo text-light-on-primary' : 'text-charcoal dark:text-dark-on-surface'}`}>
                {dayNumber}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
})

WeeklyStrip.displayName = 'WeeklyStrip'

export default WeeklyStrip