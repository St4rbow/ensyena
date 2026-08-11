import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import TransactionModal from './TransactionModal'
import { CurrencyProvider } from '../hooks/useCurrency'
import { ThemeProvider } from '../hooks/useTheme'

function renderModal() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <CurrencyProvider>
          <TransactionModal editing={null} onClose={() => {}} />
        </CurrencyProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  localStorage.setItem('ensyena-currency', 'IDR')
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => ({
      ok: true,
      status: 200,
      json: async () =>
        url.includes('/categories')
          ? { items: [{ _id: 'a'.repeat(24), name: 'Food & drink', type: 'expense' }] }
          : { idrPerUsd: 16000, source: 'fallback', fetchedAt: new Date().toISOString() },
    })),
  )
})

describe('the amount field', () => {
  it('accepts the amounts people actually type', () => {
    const { unmount } = renderModal()
    const amount = screen.getByLabelText(/Amount in IDR/) as HTMLInputElement

    // A rupiah figure has no cents and is never a round thousand by accident.
    for (const typed of ['50000', '175000', '12500', '1000000', '7']) {
      amount.value = typed
      expect(
        { typed, valid: amount.checkValidity(), why: amount.validationMessage },
        'the browser must not reject an ordinary amount',
      ).toEqual({ typed, valid: true, why: '' })
    }

    unmount()
  })

  it('still rejects zero and negative amounts', () => {
    const { unmount } = renderModal()
    const amount = screen.getByLabelText(/Amount in IDR/) as HTMLInputElement

    for (const typed of ['0', '-5000']) {
      amount.value = typed
      expect(amount.checkValidity(), `${typed} must be refused`).toBe(false)
    }

    unmount()
  })
})
