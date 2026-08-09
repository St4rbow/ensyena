import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

export interface AccountSummary {
  transactions: number
  categories: number
}

export function useAccountSummary() {
  return useQuery({
    queryKey: ['account', 'summary'],
    queryFn: () => api.get<AccountSummary>('/account/summary'),
  })
}

export function useDeleteAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (password: string) => api.delete('/account', { password }),
    onSuccess: () => {
      queryClient.clear()
      queryClient.setQueryData(['me'], null)
    },
  })
}
