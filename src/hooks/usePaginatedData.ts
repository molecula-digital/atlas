'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { fetchPaginated, type PaginatedResponse } from '@/lib/api'

interface UsePaginatedDataOptions {
  endpoint: string
  params?: Record<string, string>
  pageSize: number
  /** Element scrolled into view on page change; falls back to the top of the page. */
  scrollTargetId?: string
  /**
   * Hold the request until the caller's params are settled (e.g. read from
   * the URL after mount), so the first fetch is the right one. Default true.
   */
  enabled?: boolean
}

/** A failed request: `rateLimited` is a 429, worth a "wait a moment" message. */
export interface PaginatedError {
  rateLimited: boolean
}

interface UsePaginatedDataResult<T> {
  /** The last successful response; kept on screen while a later request fails. */
  data: PaginatedResponse<T> | null
  loading: boolean
  /** Set when the latest request failed; cleared by the next success. */
  error: PaginatedError | null
  /** Repeat the latest request. */
  retry: () => void
  page: number
  setPage: (page: number) => void
}

/**
 * Owns the paging half of a paginated list: the request, the `?page=` query
 * param, and the scroll on page change. Rendering stays with the caller.
 */
export function usePaginatedData<T>({
  endpoint,
  params,
  pageSize,
  scrollTargetId,
  enabled = true,
}: UsePaginatedDataOptions): UsePaginatedDataResult<T> {
  const [data, setData] = useState<PaginatedResponse<T> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<PaginatedError | null>(null)
  const [page, setPageState] = useState(() => {
    if (typeof window === 'undefined') return 1
    const p = parseInt(
      new URLSearchParams(window.location.search).get('page') || '1',
      10,
    )
    return p > 0 ? p : 1
  })

  // Stabilize params reference to avoid infinite re-fetch loops
  const paramsKey = useMemo(() => JSON.stringify(params ?? {}), [params])

  // Only the newest request may update state. Changing params resets the
  // page in a second render, so two requests can be in flight at once.
  const latestRequest = useRef(0)

  const fetchData = useCallback(
    async (target: number) => {
      const requestId = ++latestRequest.current
      setLoading(true)
      try {
        const stableParams = JSON.parse(paramsKey) as Record<string, string>
        const result = await fetchPaginated<T>(endpoint, {
          ...stableParams,
          page: String(target),
          limit: String(pageSize),
        })
        if (requestId !== latestRequest.current) return
        setData(result)
        setError(null)
      } catch (err) {
        if (requestId !== latestRequest.current) return
        console.error('usePaginatedData fetch error:', err)
        // Keep the previous results; the caller decides how to show the failure.
        setError({
          rateLimited: err instanceof Error && /\b429\b/.test(err.message),
        })
      } finally {
        if (requestId === latestRequest.current) setLoading(false)
      }
    },
    [endpoint, paramsKey, pageSize],
  )

  // Reset to page 1 when params change. The first settled params keep the
  // `?page=` the visitor arrived with.
  const settledKey = useRef<string | null>(null)
  useEffect(() => {
    if (!enabled) return
    if (settledKey.current !== null && settledKey.current !== paramsKey) {
      queueMicrotask(() => setPageState(1))
    }
    settledKey.current = paramsKey
  }, [paramsKey, enabled])

  useEffect(() => {
    if (!enabled) return
    void Promise.resolve().then(() => fetchData(page))
  }, [fetchData, page, enabled])

  const setPage = useCallback(
    (target: number) => {
      setPageState(target)
      const url = new URL(window.location.href)
      if (target <= 1) url.searchParams.delete('page')
      else url.searchParams.set('page', String(target))
      window.history.pushState({}, '', url.pathname + url.search)
      if (scrollTargetId) {
        document
          .getElementById(scrollTargetId)
          ?.scrollIntoView({ behavior: 'smooth' })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [scrollTargetId],
  )

  const retry = useCallback(() => {
    void fetchData(page)
  }, [fetchData, page])

  return { data, loading, error, retry, page, setPage }
}
