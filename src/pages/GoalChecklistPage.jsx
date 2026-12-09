import { useCallback, useRef, useState } from 'react'
import { Sidebar, TopNav } from '../components/dashboard'
import { CHECKLIST_GOAL as checklistGoal, CHECKLIST_MONTHS as checklistMonths } from '../data/goals.unified'
import ProgressHeader from '../components/dashboard/checklist/ProgressHeader'
import MonthAccordion from '../components/dashboard/checklist/MonthAccordion'
import MiniMap from '../components/dashboard/checklist/MiniMap'
import { useTheme } from '../context/ThemeContext'
import { useNavigate } from 'react-router-dom'

// Compute initially completed task IDs from checklist months
const initiallyCompleted = new Set(
  checklistMonths
    .flatMap((m) => m.tasks.filter((t) => t.completed).map((t) => t.id))
)

export default function GoalChecklistPage() {
  const { isDark } = useTheme()
  const navigate = useNavigate()
  const [activeMonthId, setActiveMonthId] = useState('month-3')
  const [completedTaskIds, setCompletedTaskIds] = useState(initiallyCompleted)
  const monthRefs = useRef({})

  const setMonthRef = useCallback((id, node) => {
    monthRefs.current[id] = node
  }, [])

  const toggleTask = useCallback((id) => {
    setCompletedTaskIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const selectMonth = useCallback((id) => {
    navigate(`/month-detail?month=${encodeURIComponent(id)}`)
  }, [])

  const scrollToMonth = useCallback((id) => {
    monthRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const jumpToActiveMonth = useCallback((id) => {
    if (id) scrollToMonth(id)
  }, [scrollToMonth])

  return (
    <div
      className={`min-h-screen w-full text-charcoal dark:text-dark-on-surface font-body antialiased flex ${isDark ? 'dark' : ''}`}
      style={{ colorScheme: isDark ? 'dark' : 'light' }}
    >
      <div className="w-full flex flex-col lg:flex-row overflow-visible relative">
        <Sidebar />
        <div className="flex-1 min-w-0 px-3 sm:px-4 lg:px-6 py-4 sm:py-5 lg:py-6 flex flex-col gap-4 sm:gap-5 lg:gap-gutter-xl bg-shell-surface dark:bg-dark-surface-variant">
          <TopNav />
          <main className="flex flex-col gap-4 sm:gap-5 lg:gap-gutter-lg">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <ProgressHeader goal={checklistGoal} monthId={activeMonthId} onJump={jumpToActiveMonth} />
              <MiniMap months={checklistMonths} activeMonthId={activeMonthId} onJump={setActiveMonthId} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-gutter-lg items-start">
              <div className="flex flex-col gap-3 sm:gap-gutter-md col-span-full">
                <MonthAccordion
                  months={checklistMonths}
                  activeMonthId={activeMonthId}
                  onSelectMonth={selectMonth}
                  completedTaskIds={completedTaskIds}
                  onToggleTask={toggleTask}
                  setMonthRef={setMonthRef}
                />
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

GoalChecklistPage.displayName = 'GoalChecklistPage'
