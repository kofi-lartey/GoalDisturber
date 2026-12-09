import { Sidebar, TopNav } from '../components/dashboard'
import { Outlet } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

export default function DashboardLayout() {
  const { isDark } = useTheme()

  return (
    <div
      className={`min-h-screen w-full bg-shell-surface dark:bg-dark-surface-variant text-charcoal dark:text-dark-on-surface font-body antialiased flex flex-col lg:flex-row relative ${isDark ? 'dark' : ''}`}
      style={{ colorScheme: isDark ? 'dark' : 'light' }}
    >
      <Sidebar />
      <div className="flex-1 min-w-0 px-3 lg:px-4 py-2 flex flex-col gap-2">
        <TopNav />
        <main className="dashboard-compact flex flex-col gap-3">
          <Outlet />
        </main>
      </div>
    </div>
  )
}