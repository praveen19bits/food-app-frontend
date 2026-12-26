import { useCallback, useEffect, useRef, useState } from 'react'

// Loads data now, and again every `interval` milliseconds while the tab is visible.
// `interval` can also be a function of { data, error }, and null means not again.
// Keeps the last data if a later load fails; `error` then says so.
//
// `load` must always load the same thing. To load something else, give the
// component a different key.
export function usePolling(load, interval) {
  const [state, setState] = useState({ data: undefined, error: null })
  const latest = useRef({ load, interval, state })
  // Tells whether something newer happened while a request was on its way.
  const version = useRef(0)

  useEffect(() => {
    latest.current = { load, interval, state }
  })

  const refresh = useCallback(async () => {
    const started = ++version.current
    try {
      const data = await latest.current.load()
      if (started === version.current) setState({ data, error: null })
    } catch (error) {
      if (started === version.current) setState((current) => ({ ...current, error }))
    }
  }, [])

  // For what the user just changed. Without this, an older answer that arrives
  // late would briefly undo the change on the screen.
  const update = useCallback((change) => {
    version.current++
    setState((current) => ({ data: change(current.data), error: null }))
  }, [])

  useEffect(() => {
    let stopped = false
    let timer

    async function run() {
      if (!document.hidden) await refresh()
      // Lets React store the result first, because the interval can depend on it.
      timer = setTimeout(planNext)
    }
    function planNext() {
      const { interval: next, state: result } = latest.current
      const delay = typeof next === 'function' ? next(result) : next
      if (!stopped && delay !== null) timer = setTimeout(run, delay)
    }
    function onVisible() {
      if (!document.hidden) refresh()
    }

    run()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      stopped = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh])

  return { ...state, refresh, update }
}
