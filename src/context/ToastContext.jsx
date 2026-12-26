import { createContext, useCallback, useContext, useRef, useState } from 'react'

const ToastContext = createContext(null)
const VISIBLE_MS = 5000

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const dismiss = useCallback((id) => setToasts((all) => all.filter((toast) => toast.id !== id)), [])

  // type: 'success', 'danger' or 'info'
  const showToast = useCallback(
    (message, type = 'success') => {
      const id = nextId.current++
      setToasts((all) => [...all.slice(-2), { id, message, type }])
      setTimeout(() => dismiss(id), VISIBLE_MS)
    },
    [dismiss]
  )

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {/* Always present, because screen readers only announce changes of a known region. */}
      <div className="app-toasts" role="status" aria-live="polite">
        {toasts.map(({ id, message, type }) => (
          <div key={id} className={`app-toast app-toast-${type}`}>
            <span>{message}</span>
            <button
              type="button"
              className="btn-close btn-close-white btn-sm"
              aria-label="Dismiss"
              onClick={() => dismiss(id)}
            ></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
