import { useEffect, useId, useRef } from 'react'

// A modal dialog. The browser's own element keeps the focus inside and closes on Escape.
export default function Dialog({ title, onClose, children, wide = false }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={`app-dialog ${wide ? 'app-dialog-wide' : ''}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // A click on the dialog itself, not on its content, is one on the backdrop.
      onClick={(event) => {
        if (event.target === ref.current) onClose()
      }}
    >
      <div className="app-dialog-content">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <h2 id={titleId} className="h5 mb-0">
            {title}
          </h2>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
