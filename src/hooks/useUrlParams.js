import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Syncs filter state with URL search params (React Router v7 / v6).
 *
 * Usage:
 *   const { params, setParam, setParams, resetParams } = useUrlParams({ page: '1' })
 *
 * @param {Object} defaults  Default values merged under URL params.
 */
export function useUrlParams(defaults = {}) {
  const [searchParams, setSearchParams] = useSearchParams()

  // Merge defaults with current URL params (URL wins)
  const params = useMemo(() => {
    const merged = { ...defaults }
    for (const [key, value] of searchParams.entries()) {
      merged[key] = value
    }
    return merged
  }, [searchParams, defaults]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Set a single param. Pass null / undefined / '' to remove it. */
  const setParam = useCallback(
    (key, value) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value == null || value === '') {
            next.delete(key)
          } else {
            next.set(key, String(value))
          }
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  /** Set multiple params at once. */
  const setParams = useCallback(
    (updates) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          Object.entries(updates).forEach(([key, value]) => {
            if (value == null || value === '') {
              next.delete(key)
            } else {
              next.set(key, String(value))
            }
          })
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  /** Clear all URL params. */
  const resetParams = useCallback(
    () => setSearchParams({}, { replace: true }),
    [setSearchParams],
  )

  return { params, setParam, setParams, resetParams, searchParams }
}
