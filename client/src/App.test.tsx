import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import { CurrencyProvider } from './hooks/useCurrency'
import { ThemeProvider } from './hooks/useTheme'

function renderApp() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <CurrencyProvider>
          <MemoryRouter initialEntries={['/']}>
            <App />
          </MemoryRouter>
        </CurrencyProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: 'Authentication required' }),
    }),
  )
})

afterEach(() => {
  vi.useRealTimers()
})

describe('App', () => {
  it('shows the boot splash, then sends a signed-out visitor to the sign-in page', async () => {
    const { unmount } = renderApp()

    expect(screen.getByRole('status', { name: 'Loading Ensyena' })).toBeDefined()
    expect(screen.queryByRole('heading', { name: 'Sign in' })).toBeNull()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1700)
    })
    // The sign-in screen is its own chunk; wait for it rather than for a delay.
    await act(async () => {
      await import('./pages/LoginPage')
    })

    expect(screen.queryByRole('status', { name: 'Loading Ensyena' })).toBeNull()
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeDefined()
    // The lockup carries the brand name on the auth screens.
    expect(screen.getByAltText('Ensyena')).toBeDefined()

    unmount()
  })
})
