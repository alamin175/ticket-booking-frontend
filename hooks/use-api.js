'use client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'

// The request path doubles as the cache key.
export const useApi = (path, options) =>
  useQuery({ queryKey: [path], queryFn: ({ signal }) => api(path, { signal }), enabled: Boolean(path), ...options })

export function useInvalidate() {
  const client = useQueryClient()
  return (...prefixes) =>
    client.invalidateQueries({ predicate: (q) => prefixes.some((p) => String(q.queryKey[0]).startsWith(p)) })
}

// A mutation that reports errors as toasts and refreshes the given path prefixes.
export function useAction(fn, { success, invalidate = [], onSuccess, onError } = {}) {
  const refresh = useInvalidate()
  return useMutation({
    mutationFn: fn,
    onSuccess: async (data, vars) => {
      if (success) toast.success(typeof success === 'function' ? success(data, vars) : success)
      if (invalidate.length) refresh(...invalidate)
      await onSuccess?.(data, vars)
    },
    onError: (err, vars) => {
      if (!onError?.(err, vars)) toast.error(err.message)
    },
  })
}

export function useAuth() {
  const { data, isPending, isError, refetch } = useApi('/auth/me', { staleTime: 60000 })
  return { user: data?.user || null, isPending, isError, refetch }
}
