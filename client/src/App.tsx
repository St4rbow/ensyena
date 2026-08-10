import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router'
import { useMe } from './hooks/useAuth'
import BootSplash from './components/BootSplash'

// Every screen is its own chunk: a signed-out visitor never downloads the
// dashboard, and a signed-in one never downloads the password screens.
const loadAppLayout = () => import('./components/AppLayout')
const loadLoginPage = () => import('./pages/LoginPage')
const loadRegisterPage = () => import('./pages/RegisterPage')
const loadForgotPasswordPage = () => import('./pages/ForgotPasswordPage')
const loadResetPasswordPage = () => import('./pages/ResetPasswordPage')
const loadDashboardPage = () => import('./pages/DashboardPage')
const loadTransactionsPage = () => import('./pages/TransactionsPage')
const loadReportsPage = () => import('./pages/ReportsPage')
const loadProfilePage = () => import('./pages/ProfilePage')

const AppLayout = lazy(loadAppLayout)
const LoginPage = lazy(loadLoginPage)
const RegisterPage = lazy(loadRegisterPage)
const ForgotPasswordPage = lazy(loadForgotPasswordPage)
const ResetPasswordPage = lazy(loadResetPasswordPage)
const DashboardPage = lazy(loadDashboardPage)
const TransactionsPage = lazy(loadTransactionsPage)
const ReportsPage = lazy(loadReportsPage)
const ProfilePage = lazy(loadProfilePage)

const AUTH_SCREENS: Record<string, () => Promise<unknown>> = {
  '/login': loadLoginPage,
  '/register': loadRegisterPage,
  '/forgot-password': loadForgotPasswordPage,
  '/reset-password': loadResetPasswordPage,
}

const APP_SCREENS: Record<string, () => Promise<unknown>> = {
  '/transactions': loadTransactionsPage,
  '/reports': loadReportsPage,
  '/profile': loadProfilePage,
}

/** The chunks the very first paint after the splash will need. */
function firstScreenChunks(pathname: string, signedIn: boolean): Promise<unknown>[] {
  const authScreen = AUTH_SCREENS[pathname]
  if (authScreen) return [authScreen()]
  if (!signedIn) return [loadLoginPage()]
  return [loadAppLayout(), (APP_SCREENS[pathname] ?? loadDashboardPage)()]
}

/** The session check usually finishes in milliseconds, which would make the
 *  splash a flicker. Hold it long enough for the animation to read. */
const MIN_SPLASH_MS = 1600

function useMinimumSplash(): boolean {
  const [elapsed, setElapsed] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setElapsed(true), MIN_SPLASH_MS)
    return () => clearTimeout(timer)
  }, [])

  return elapsed
}

/** The splash is dead time on the wire, so it fetches the screen that follows.
 *  Waiting for that here is what keeps the splash mounted once: hand over only
 *  when the next screen can render immediately, never to a Suspense fallback. */
function useFirstScreenReady(signedIn: boolean | undefined): boolean {
  const [ready, setReady] = useState(false)
  // The screen being loaded is the one the session started on.
  const [pathname] = useState(() => window.location.pathname)

  useEffect(() => {
    if (signedIn === undefined) return
    let active = true
    Promise.all(firstScreenChunks(pathname, signedIn))
      // A chunk that fails to load must not strand anyone on the splash; the
      // error boundary downstream is a better place to surface it.
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [signedIn, pathname])

  return ready
}

function RequireAuth() {
  const { data: me } = useMe()
  if (!me) return <Navigate to="/login" replace />
  return <Outlet />
}

function App() {
  const { data: me, isPending } = useMe()
  const minimumElapsed = useMinimumSplash()
  const screenReady = useFirstScreenReady(isPending ? undefined : Boolean(me))
  const booting = isPending || !minimumElapsed || !screenReady

  // The splash is an overlay, not a replacement: the app renders behind it and
  // is simply uncovered. Keeping it at a fixed position in this fragment is
  // what stops React remounting it — a remount would replay the animation and
  // write the name a second time. Routes wait for the session check so nobody
  // is bounced to /login before we know who they are.
  return (
    <>
      {!isPending && (
        <Suspense fallback={null}>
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
      )}
      {booting && <BootSplash />}
    </>
  )
}

export default App
