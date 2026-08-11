import { Suspense } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useMe, useLogout } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { useCurrency } from '../hooks/useCurrency'
import type { Currency } from '../lib/types'
import mark from '../assets/ensyena-mark.webp'
import {
  ChartIcon,
  GridIcon,
  MoonIcon,
  PlusIcon,
  RowsIcon,
  SignOutIcon,
  SunIcon,
  UserIcon,
} from './icons'

const NAV = [
  { to: '/', label: 'Dashboard', icon: GridIcon },
  { to: '/transactions', label: 'Transactions', icon: RowsIcon },
  { to: '/reports', label: 'Reports', icon: ChartIcon },
  { to: '/profile', label: 'Profile', icon: UserIcon },
]

const TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/reports': 'Reports',
  '/profile': 'Profile',
}

function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      {/* Empty alt: the wordmark beside it already says the name. */}
      <img src={mark} alt="" width={28} height={28} className="size-7 shrink-0" />
      <span className="font-display text-sm font-semibold tracking-[0.3em] uppercase [font-stretch:125%]">
        Ensyena
      </span>
    </span>
  )
}

function CurrencySwitch() {
  const { currency, setCurrency } = useCurrency()
  return (
    <div
      className="flex rounded-md border border-line p-0.5"
      role="group"
      aria-label="Display currency"
      title="Converts the figures on screen. Your records are unchanged."
    >
      {(['IDR', 'USD'] as Currency[]).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setCurrency(option)}
          aria-pressed={currency === option}
          className={`rounded px-2.5 py-1 font-mono text-xs transition-colors ${
            currency === option
              ? 'bg-primary text-primary-ink'
              : 'text-soft hover:text-ink'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

function ThemeToggle() {
  const { dark, toggle } = useTheme()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="rounded-md border border-line p-2 text-soft transition-colors hover:text-ink"
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}

export default function AppLayout() {
  const { data: me } = useMe()
  const logout = useLogout()
  const { pathname } = useLocation()
  const title = TITLES[pathname] ?? 'Ensyena'

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 border-l-2 px-4 py-2.5 text-sm transition-colors ${
      isActive
        ? 'border-primary bg-sidebar-active font-medium text-sidebar-text'
        : 'border-transparent text-sidebar-text/70 hover:text-sidebar-text'
    }`

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[14rem_1fr]">
      {/* Desktop sidebar — its own full-height column, so page scrolling
          moves the content beside it and never the navigation. */}
      {/* The border carries the edge in dark mode, where the rail and the page
          are both near-black and would otherwise merge. */}
      <aside className="hidden border-r border-line bg-sidebar text-sidebar-text md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:self-start">
        <div className="px-4 py-6">
          <Wordmark />
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={navLinkClass}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-sidebar-line px-4 py-4">
          <p className="mb-2 truncate text-xs text-sidebar-text/70">{me?.name}</p>
          <button
            type="button"
            onClick={() => logout.mutate()}
            className="flex items-center gap-2 text-sm text-sidebar-text/70 transition-colors hover:text-sidebar-text"
          >
            <SignOutIcon />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Mobile header */}
        <header className="flex items-center justify-between border-b border-line bg-sidebar px-4 py-3 text-sidebar-text md:hidden">
          <Wordmark />
          <button
            type="button"
            onClick={() => logout.mutate()}
            aria-label="Sign out"
            className="p-1 text-sidebar-text/70"
          >
            <SignOutIcon />
          </button>
        </header>

        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-8">
          <h1 className="border-l-2 border-primary pl-3 font-display text-sm font-semibold tracking-[0.18em] uppercase [font-stretch:118%]">
            {title}
          </h1>
          <div className="flex items-center gap-2">
            <CurrencySwitch />
            <ThemeToggle />
            <Link
              to="/transactions?new=1"
              className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90"
            >
              <PlusIcon width={16} height={16} />
              <span className="hidden sm:inline">Add transaction</span>
            </Link>
          </div>
        </div>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 md:px-8 md:pb-8">
          {/* Page chunks load here, so the shell never blinks on navigation. */}
          <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-tint" />}>
            <Outlet />
          </Suspense>
        </main>

        {/* Mobile bottom nav */}
        <nav
          className="fixed inset-x-0 bottom-0 flex justify-around border-t border-line bg-card py-2 md:hidden"
          aria-label="Main"
        >
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1 text-[0.65rem] ${
                  isActive ? 'text-primary' : 'text-soft'
                }`
              }
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
