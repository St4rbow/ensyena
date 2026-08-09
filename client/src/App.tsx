import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router'
import { useMe } from './hooks/useAuth'
import BootSplash from './components/BootSplash'

// Every screen is its own chunk: a signed-out visitor never downloads the
// dashboard, and a signed-in one never downloads the password screens.
const AppLayout = lazy(() => import('./components/AppLayout'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const TransactionsPage = lazy(() => import('./pages/TransactionsPage'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))

/** The session check usually finishes in milliseconds, which would make the
 *  splash a flicker. Hold it long enough for the animation to read. */
const MIN_SPLASH_MS = 1600

function useBootSplash(ready: boolean): boolean {
  const [minElapsed, setMinElapsed] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setMinElapsed(true), MIN_SPLASH_MS)
    return () => clearTimeout(timer)
  }, [])

  return !ready || !minElapsed
}

/** The splash is dead time on the wire — spend it fetching whichever screen
 *  comes next, so the hand-off has nothing left to wait for. */
function usePrefetchNextScreen(signedIn: boolean | undefined) {
  useEffect(() => {
    if (signedIn === undefined) return
    if (signedIn) {
      void import('./components/AppLayout')
      void import('./pages/DashboardPage')
    } else {
      void import('./pages/LoginPage')
    }
  }, [signedIn])
}

function RequireAuth() {
  const { data: me } = useMe()
  if (!me) return <Navigate to="/login" replace />
  return <Outlet />
}

function App() {
  const { data: me, isPending } = useMe()
  const showSplash = useBootSplash(!isPending)

  usePrefetchNextScreen(isPending ? undefined : Boolean(me))

  if (showSplash) return <BootSplash />

  return (
    <Suspense fallback={<BootSplash />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App
