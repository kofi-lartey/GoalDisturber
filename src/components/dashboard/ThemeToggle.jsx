import { useTheme } from '../../context/ThemeContext'
import { Sun, Moon } from 'lucide-react'

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <div
      role="group"
      aria-label="Theme polarity"
      className="inline-flex items-center p-1 rounded-full bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline"
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-pressed={theme === 'light'}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-headline text-label-sm transition-colors ${theme === 'light' ? 'bg-electric-indigo text-light-on-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}
      >
        <Sun size={14} strokeWidth={1.8} aria-hidden="true" />
        Light
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-pressed={theme === 'dark'}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-headline text-label-sm transition-colors ${theme === 'dark' ? 'bg-electric-indigo text-light-on-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}
      >
        <Moon size={14} strokeWidth={1.8} aria-hidden="true" />
        Dark
      </button>
    </div>
  )
}