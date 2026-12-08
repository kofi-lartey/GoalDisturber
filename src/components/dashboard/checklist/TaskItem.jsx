import { motion } from 'framer-motion'
import { BookOpenCheck, Hammer } from 'lucide-react'

const typeStyles = {
  task: 'bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline hover:border-electric-indigo dark:hover:border-dark-primary',
  quiz: 'bg-soft-lavender/40 dark:bg-dark-primary-container/30 border border-dashed-border dark:border-dark-outline',
  project: 'bg-soft-lavender/40 dark:bg-dark-primary-container/30 border border-dashed-border dark:border-dark-outline',
}

const typeChips = {
  quiz: 'bg-soft-lavender dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container',
  project: 'bg-blush-fill dark:bg-dark-error text-blush-text dark:text-dark-on-error',
}

export default function TaskItem({ task, checked, onToggle }) {
  const completed = Boolean(checked)
  const isTask = task.type === 'task'

  return (
    <motion.label
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.995 }}
      className={`flex items-center justify-between gap-gutter-md p-gutter-sm rounded-md cursor-pointer transition-colors duration-state-change ease-out ${
        completed
          ? 'bg-shell-surface dark:bg-dark-surface-variant border border-hairline dark:border-dark-outline'
          : typeStyles[task.type]
      }`}
    >
      <span className="flex items-center gap-gutter-sm">
        <input
          type="checkbox"
          checked={completed}
          onChange={onToggle}
          className="w-4 h-4 rounded shrink-0 text-electric-indigo dark:text-dark-primary border-dashed-border dark:border-dark-outline focus:ring-electric-indigo"
        />
        {task.type === 'quiz' && (
          <BookOpenCheck size={18} className="text-electric-indigo-hover dark:text-dark-primary" />
        )}
        {task.type === 'project' && (
          <Hammer size={18} className="text-electric-indigo-hover dark:text-dark-primary" />
        )}
        <span
          className={`tabular-nums transition-colors duration-[120ms] ease-out ${
            completed
              ? 'font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through'
              : 'font-headline text-body-md text-charcoal dark:text-dark-on-surface'
          }`}
        >
          {task.title}
        </span>
      </span>
      {isTask ? (
        <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {task.duration}
        </span>
      ) : (
        <span className={`px-2.5 py-0.5 rounded-full font-headline text-label-sm ${typeChips[task.type]}`}>
          {task.type.charAt(0).toUpperCase() + task.type.slice(1)}
        </span>
      )}
    </motion.label>
  )
}
