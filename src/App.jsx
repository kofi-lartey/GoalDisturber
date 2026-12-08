import { useEffect } from 'react'
import { useHashRoute } from './hooks/useHashRoute'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import Home from './components/Home'
import HowItWorksPage from './components/HowItWorksPage'
import FeaturesPage from './components/FeaturesPage'
import FaqsPage from './components/FaqsPage'
import GoalWallPage from './components/GoalWallPage'
import SignUp from './pages/SignUp'
import Login from './pages/Login'
import VerifyOtp from './pages/VerifyOtp'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import DashboardPage from './pages/DashboardPage'
import TodayPage from './pages/TodayPage'
import CalendarPage from './pages/CalendarPage'
import ImportPage from './pages/ImportPage'
import DescribePage from './pages/DescribePage'
import ParsePage from './pages/ParsePage'
import GoalChecklistPage from './pages/GoalChecklistPage'
import MonthDetailPage from './pages/MonthDetailPage'
import NudgesPage from './pages/NudgesPage'
import AlertsPage from './pages/AlertsPage'
import WallPage from './pages/WallPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import CurriculumOverviewPage from './pages/CurriculumOverviewPage'
import CourseModulePage from './pages/CourseModulePage'
import MonthlyChecklistPage from './pages/MonthlyChecklistPage'
import GoalDetailPage from './pages/GoalDetailPage'
import GoalsPage from './pages/GoalsPage'
import DashboardLayout from './layout/DashboardLayout'
import mainPageBg from './assets/MianPageBg2.jpg.jpg'

// Private routes: require authentication, rendered inside DashboardLayout
const PRIVATE_ROUTES = new Set(['account', 'dashboard', 'today', 'calendar', 'describe', 'import', 'parse', 'nudges', 'alerts', 'wall', 'profile', 'settings', 'integrations', 'checklists', 'month-detail', 'curriculum', 'curriculum-month', 'curriculum-checklist', 'goals', 'goal-detail'])

// Private routes that render their own layout (no DashboardLayout wrapper)
const PRIVATE_SELF_LAYOUT = new Set(['month-detail', 'checklists', 'curriculum', 'curriculum-month', 'curriculum-checklist', 'goal-detail'])

function getRouteComponent(name, params) {
  switch (name) {
    // Public
    case 'how-it-works': return <HowItWorksPage />
    case 'features': return <FeaturesPage />
    case 'faqs': return <FaqsPage />
    case 'goal-wall': return <GoalWallPage />
    case 'signup': return <SignUp />
    case 'login': return <Login />
    case 'verify-otp': return <VerifyOtp params={params} />
    case 'forgot-password': return <ForgotPassword />
    case 'reset-password': return <ResetPassword params={params} />
    // Private
    case 'month-detail': return <MonthDetailPage monthId={params.month} />
    case 'checklists': return <GoalChecklistPage />
    case 'curriculum': return <CurriculumOverviewPage curriculumId={params.curriculum} />
    case 'curriculum-month': return <CourseModulePage monthId={params.month} curriculumId={params.curriculum} />
    case 'curriculum-checklist': return <MonthlyChecklistPage monthId={params.month} curriculumId={params.curriculum} />
    case 'dashboard':
    case 'account': return <DashboardPage />
    case 'today': return <TodayPage />
    case 'calendar': return <CalendarPage />
    case 'describe': return <DescribePage />
    case 'import': return <ImportPage />
    case 'parse': return <ParsePage />
    case 'nudges': return <NudgesPage />
    case 'alerts': return <AlertsPage />
    case 'wall': return <WallPage />
    case 'profile': return <ProfilePage />
    case 'settings': return <SettingsPage />
    case 'goal-detail': return <GoalDetailPage goalId={params.id} curriculumId={params.curriculum} />
    case 'goals': return <GoalsPage />
    case 'integrations': return <SettingsPage />
    default: return <Home />
  }
}

function getLayout(name) {
  if (PRIVATE_SELF_LAYOUT.has(name)) return 'self'
  if (PRIVATE_ROUTES.has(name)) return 'dashboard'
  return 'public'
}

function AuthGuard({ children }) {
  const { status } = useAuth()
  const { isDark } = useTheme()

  useEffect(() => {
    if (status === 'anon') {
      window.location.hash = '#login'
    }
  }, [status])

  if (status === 'loading') {
    return (
      <div
        className={`flex min-h-screen w-full items-center justify-center bg-shell-surface dark:bg-dark-surface-variant ${isDark ? 'dark' : ''}`}
        style={{ colorScheme: isDark ? 'dark' : 'light' }}
      >
        <p className="font-headline text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading…</p>
      </div>
    )
  }

  if (status !== 'authed') {
    return null
  }

  return children
}

function AppRoutes() {
  const { name, params } = useHashRoute()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [name])

  const layout = getLayout(name)
  const content = getRouteComponent(name, params)

  // Public routes (including #goal-wall) render in the public marketing shell
  if (layout === 'public') {
    return (
      <div
        className="flex min-h-screen w-full items-center justify-center bg-canvas-bg bg-cover bg-center p-3 font-body text-charcoal antialiased lg:p-6"
        style={{ backgroundImage: `url(${mainPageBg})` }}
      >
        <div className="flex w-full max-w-[1220px] flex-col overflow-hidden rounded-xl border border-hairline bg-shell-surface shadow-[0_24px_60px_-15px_rgba(36,33,69,0.12)]">
          {content}
        </div>
      </div>
    )
  }

  // Private routes require authentication
  if (layout === 'self') {
    return <AuthGuard>{content}</AuthGuard>
  }

  return (
    <AuthGuard>
      <DashboardLayout>{content}</DashboardLayout>
    </AuthGuard>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  )
}
