import { MonthItem } from './MonthItem'

export default function MonthAccordion({ months, activeMonthId, onSelectMonth, completedTaskIds, onToggleTask, setMonthRef }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-gutter-lg">
      {months.map((month) => {
        const isActive = month.id === activeMonthId
        const isCompleted = month.status === 'completed'
        return (
          <MonthItem
            key={month.id}
            month={month}
            isActive={isActive}
            isCompleted={isCompleted}
            onSelect={() => onSelectMonth(month.id)}
            completedTaskIds={completedTaskIds}
            onToggleTask={onToggleTask}
            ref={(node) => setMonthRef(month.id, node)}
          />
        )
      })}
    </div>
  )
}

MonthAccordion.displayName = 'MonthAccordion'
