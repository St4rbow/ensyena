import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import { api } from '../lib/api'
import type {
  Category,
  CategoryTotal,
  Granularity,
  Series,
  Summary,
  Transaction,
  TransactionPage,
  TxType,
} from '../lib/types'

export interface TxFilters {
  type?: TxType
  categoryId?: string
  from?: string
  to?: string
  page: number
  limit: number
}

function queryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value))
  }
  return search.toString()
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<{ items: Category[] }>('/categories'),
    select: (data) => data.items,
    staleTime: 5 * 60 * 1000,
  })
}

export function useTransactions(filters: TxFilters) {
  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: () =>
      api.get<TransactionPage>(`/transactions?${queryString({ ...filters })}`),
    placeholderData: (previous) => previous,
  })
}

export interface DateRange {
  from: string
  to: string
}

export function useSummary(range?: DateRange) {
  return useQuery({
    queryKey: ['stats', 'summary', range ?? 'all-time'],
    queryFn: () => api.get<Summary>(`/stats/summary?${queryString({ ...range })}`),
  })
}

export function useSeries(granularity: Granularity) {
  return useQuery({
    queryKey: ['stats', 'series', granularity],
    queryFn: () => api.get<Series>(`/stats/series?${queryString({ granularity })}`),
  })
}

export function useByCategory(type: TxType, range?: DateRange) {
  return useQuery({
    queryKey: ['stats', 'by-category', type, range ?? 'all-time'],
    queryFn: () =>
      api.get<{ items: CategoryTotal[] }>(
        `/stats/by-category?${queryString({ type, ...range })}`,
      ),
    select: (data) => data.items,
  })
}

export interface TransactionInput {
  type: TxType
  /** Base-currency amount, already converted from whatever the reader typed. */
  amount: number
  categoryId: string
  note?: string
  date: string
}

function invalidateData(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: ['transactions'] })
  void queryClient.invalidateQueries({ queryKey: ['stats'] })
}

export interface ImportResult {
  imported: number
  categoriesCreated: string[]
}

export interface RowProblem {
  row: number
  problem: string
}

/** The filters the ledger is showing, so the download matches the screen. */
export function useExportTransactions() {
  return useMutation({
    mutationFn: (filters: Omit<TxFilters, 'page' | 'limit'>) =>
      api.download(
        `/transactions/export?${queryString({ ...filters })}`,
        'ensyena-transactions.xlsx',
      ),
  })
}

export function useImportTransactions() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => api.upload<ImportResult>('/transactions/import', file),
    onSuccess: () => {
      invalidateData(queryClient)
      void queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useCreateTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: TransactionInput) => api.post<Transaction>('/transactions', body),
    onSuccess: () => invalidateData(queryClient),
  })
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<TransactionInput> }) =>
      api.put<Transaction>(`/transactions/${id}`, patch),
    onSuccess: () => invalidateData(queryClient),
  })
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/transactions/${id}`),
    onSuccess: () => invalidateData(queryClient),
  })
}
