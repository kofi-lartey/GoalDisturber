import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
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
import PrivacyPage from './pages/PrivacyPage'
import TermsPage from './pages/TermsPage'
import DashboardLayout from './layout/DashboardLayout'

// Legacy demo pages (/checklists, /month-detail) rendered a hard-coded
// sample goal with sessionStorage-only ticks. Redirect them (preserving the
// query string) to the DB-aware curriculum pages instead of serving demo
// data as the signed-in user's own checklist.
function LegacyRedirect({ to }) {
  const { search } = useLocation()
  return <Navigate to={`${to}${search}`} replace />
}

function AuthGuard({ children }) {  const { status } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (status === 'anon') {
      navigate('/login', { replace: true })
    }
  }, [status, navigate])

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-shell-surface dark:bg-dark-surface-variant">
        <p className="font-headline text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading…</p>
      </div>
    )
  }

  if (status !== 'authed') {
    return null
  }

  return children || <Outlet />
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/goal-wall" element={<GoalWallPage />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<Login />} />
            <Route path="/verify-otp" element={<VerifyOtp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Private routes with DashboardLayout */}
            <Route element={<AuthGuard><DashboardLayout /></AuthGuard>}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/account" element={<DashboardPage />} />
              <Route path="/today" element={<TodayPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/checklists" element={<LegacyRedirect to="/curriculum-checklist" />} />
              <Route path="/nudges" element={<NudgesPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/wall" element={<WallPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/goals" element={<GoalsPage />} />
              <Route path="/integrations" element={<SettingsPage />} />
              <Route path="/describe" element={<DescribePage />} />
              <Route path="/import" element={<ImportPage />} />
              <Route path="/parse" element={<ParsePage />} />
            </Route>

            {/* Private routes with self layout */}
            <Route element={<AuthGuard />}>
              <Route path="/month-detail" element={<LegacyRedirect to="/curriculum-month" />} />
              <Route path="/curriculum" element={<CurriculumOverviewPage />} />
              <Route path="/curriculum-month" element={<CourseModulePage />} />
              <Route path="/curriculum-checklist" element={<MonthlyChecklistPage />} />
              <Route path="/goal-detail" element={<GoalDetailPage />} />
            </Route>

            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}