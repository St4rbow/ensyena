import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Profile, ProfileInput } from '../lib/types'

const PROFILE_KEY = ['profile']

export function useProfile() {
  return useQuery({
    queryKey: PROFILE_KEY,
    queryFn: () => api.get<Profile>('/profile'),
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ProfileInput) => api.put<Profile>('/profile', body),
    onSuccess: (profile) => {
      queryClient.setQueryData(PROFILE_KEY, profile)
      // The sidebar greets the reader by name.
      void queryClient.invalidateQueries({ queryKey: ['me'] })
    },
  })
}

export function useClearProfileDetails() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.delete<Profile>('/profile/details'),
    onSuccess: (profile) => queryClient.setQueryData(PROFILE_KEY, profile),
  })
}
