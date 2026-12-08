import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, BookOpenCheck, Check, CirclePlay, FileText, Hammer, ListChecks, Target, ChevronRight } from 'lucide-react'
import { Sidebar, TopNav } from '../components/dashboard'
import { checklistMonths } from '../data/checklists'
import { useTheme } from '../context/ThemeContext'

const LESSONS = [
  { id: 'lesson-1', title: 'Python data structures', duration: '18 min', type: 'Read' },
  { id: 'lesson-2', title: 'Prompt engineering fundamentals', duration: '32 min', type: 'Video' },
  { id: 'lesson-3', title: 'Building reliable API wrappers', duration: '24 min', type: 'Video' },
]

export default function MonthDetailPage({ monthId }) {
  const { isDark } = useTheme()
  const fallbackId = monthId || 'month-3'
  const month = useMemo(() => checklistMonths.find((item) => item.id === fallbackId) || checklistMonths[2], [fallbackId])
  const [completedIds, setCompletedIds] = useState(() => new Set(month.tasks.filter((task) => task.completed).map((task) => task.id)))
  const [lessonCompleted, setLessonCompleted] = useState(new Set(['lesson-1']))

  const toggleTask = (id) => setCompletedIds((previous) => {
    const next = new Set(previous)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })

  const toggleLesson = (id) => setLessonCompleted((previous) => {
    const next = new Set(previous)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })

  const taskItems = month.tasks.filter((item) => item.type === 'task')
  const quizzes = month.tasks.filter((item) => item.type === 'quiz')
  const projects = month.tasks.filter((item) => item.type === 'project')
  const totalItems = taskItems.length + quizzes.length + projects.length
  const doneItems = month.tasks.filter((item) => completedIds.has(item.id)).length
  const progress = totalItems ? Math.round((doneItems / totalItems) * 100) : 0

  return (
    <div
      className={`min-h-screen w-full flex flex-col lg:flex-row bg-shell-surface dark:bg-dark-surface-variant text-charcoal dark:text-dark-on-surface font-body antialiased overflow-x-hidden ${isDark ? 'dark' : ''}`}
      style={{ colorScheme: isDark ? 'dark' : 'light' }}
    >
      <Sidebar />
      <div className="flex-1 min-w-0 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-5 flex flex-col gap-3 sm:gap-4 lg:gap-5">
        <TopNav />

        <motion.header
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 sm:p-4 lg:p-6 shadow-[var(--shadow-card)] flex flex-col gap-3 sm:gap-4"
        >
          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <a
                href="#checklists"
                aria-label="Back to checklists"
                className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-hairline dark:border-dark-outline hover:bg-soft-lavender dark:hover:bg-dark-primary-container transition"
              >
                <ArrowLeft className="h-4 w-4" />
              </a>
              <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-electric-indigo text-white font-headline shadow-[var(--shadow-badge)]">
                {month.number}
              </div>
              <div className="min-w-0">
                <span className="block text-label-xs sm:text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  Month {month.number} · {month.status}
                </span>
                <h1 className="font-headline text-base sm:text-headline-md lg:text-headline-lg leading-tight text-charcoal dark:text-dark-on-surface line-clamp-2">
                  {month.title.replace(/^Month\s+\d+\s*·\s*/, '')}
                </h1>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-soft-lavender dark:bg-dark-primary-container px-2.5 py-1 font-headline text-label-xs sm:text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container capitalize">
              {month.status}
            </span>
          </div>

          <div className="w-full">
            <div className="mb-1.5 flex items-center justify-between gap-3 text-label-xs sm:text-label-sm">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Progress</span>
              <span className="font-headline text-charcoal dark:text-dark-on-surface">{progress}% <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant font-normal">({doneItems}/{totalItems})</span></span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
              <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full rounded-full bg-electric-indigo" />
            </div>
          </div>
        </motion.header>

        <main className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)] gap-3 sm:gap-4 lg:gap-5 items-start">
          <div className="flex flex-col gap-3 sm:gap-4 min-w-0">
            <SectionCard title="Tasks" icon={ListChecks} accent="text-mint-text" count={taskItems.length}>
              {taskItems.length ? taskItems.map((task, index) => (
                <CheckRow key={task.id} index={index + 1} item={task} checked={completedIds.has(task.id)} onToggle={() => toggleTask(task.id)} />
              )) : <EmptyText text="No tasks assigned for this month yet." />}
            </SectionCard>

            <SectionCard title="Lessons & videos" icon={CirclePlay} accent="text-electric-indigo" count={LESSONS.length}>
              {LESSONS.map((lesson) => (
                <motion.button
                  key={lesson.id}
                  type="button"
                  onClick={() => toggleLesson(lesson.id)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full flex items-center gap-3 rounded-xl border border-hairline dark:border-dark-outline p-3 sm:p-4 text-left hover:border-electric-indigo transition-colors touch-manipulation"
                >
                  <span className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg ${lessonCompleted.has(lesson.id) ? 'bg-mint-fill text-mint-text' : 'bg-soft-lavender text-electric-indigo'}`}>
                    {lessonCompleted.has(lesson.id) ? <Check className="h-4 w-4 sm:h-5 sm:w-5" /> : lesson.type === 'Video' ? <CirclePlay className="h-4 w-4 sm:h-5 sm:w-5" /> : <FileText className="h-4 w-4 sm:h-5 sm:w-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-headline text-sm sm:text-label-lg leading-snug text-charcoal dark:text-dark-on-surface">{lesson.title}</span>
                    <span className="text-label-xs sm:text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{lesson.type} · {lesson.duration}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
                </motion.button>
              ))}
            </SectionCard>
          </div>

          <aside className="flex flex-col gap-3 sm:gap-4 min-w-0">
            <SectionCard title="Quizzes" icon={Target} accent="text-amber-500" count={quizzes.length}>
              {quizzes.length ? quizzes.map((quiz, index) => (
                <CheckRow key={quiz.id} index={index + 1} item={quiz} checked={completedIds.has(quiz.id)} onToggle={() => toggleTask(quiz.id)} />
              )) : <EmptyText text="No quiz scheduled yet." />}
            </SectionCard>

            <SectionCard title="Projects" icon={Hammer} accent="text-fuchsia-500" count={projects.length}>
              {projects.length ? projects.map((project, index) => (
                <CheckRow key={project.id} index={index + 1} item={project} checked={completedIds.has(project.id)} onToggle={() => toggleTask(project.id)} />
              )) : <EmptyText text="No project assigned yet." />}
            </SectionCard>

            <div className="rounded-2xl border border-electric-indigo/20 bg-electric-indigo/[0.04] p-3 sm:p-4 lg:p-5">
              <BookOpenCheck className="h-5 w-5 text-electric-indigo" />
              <h2 className="mt-2 sm:mt-3 font-headline text-title-sm sm:text-title-md">Month tip</h2>
              <p className="mt-1 font-body text-label-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Complete the lessons before attempting the quiz, then use the project as proof of mastery.
              </p>
            </div>
          </aside>
        </main>
      </div>
    </div>
  )
}

function SectionCard({ title, icon: Icon, accent, count, children }) {
  return (
    <section className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 sm:p-4 lg:p-5 flex flex-col gap-2 sm:gap-3 min-w-0">
      <div className="flex items-center justify-between gap-2 border-b border-hairline dark:border-dark-outline pb-2 sm:pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Icon className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 ${accent}`} />
          <h2 className="font-headline text-title-sm sm:text-title-md truncate">{title}</h2>
        </div>
        {typeof count === 'number' && (
          <span className="shrink-0 rounded-full bg-shell-surface dark:bg-dark-surface-variant px-2 py-0.5 text-label-xs font-headline text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {count}
          </span>
        )}
      </div>
      {children}
    </section>
  )
}

function CheckRow({ index, item, checked, onToggle }) {
  return (
    <motion.label
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.995 }}
      className="flex cursor-pointer items-start sm:items-center gap-3 rounded-xl border border-hairline dark:border-dark-outline p-3 sm:p-4 hover:border-electric-indigo transition-colors touch-manipulation min-w-0"
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="mt-0.5 sm:mt-0 h-4 w-4 sm:h-5 sm:w-5 rounded text-electric-indigo shrink-0 touch-manipulation"
      />
      <span className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full bg-shell-surface dark:bg-dark-surface-variant text-label-xs font-headline">
        {index}
      </span>
      <span className={`flex-1 min-w-0 font-headline text-sm sm:text-label-lg leading-snug break-words ${checked ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through' : ''}`}>
        {item.title}
      </span>
      {item.duration && (
        <span className="shrink-0 font-mono text-label-xs sm:text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
          {item.duration}
        </span>
      )}
    </motion.label>
  )
}

function EmptyText({ text }) {
  return (
    <p className="rounded-xl border border-dashed border-dashed-border p-4 sm:p-5 text-center font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
      {text}
    </p>
  )
}
