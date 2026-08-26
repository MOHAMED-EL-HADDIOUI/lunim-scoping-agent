import { useEffect, useRef } from 'react'

// In-app replacement for window.confirm: a native <dialog> so Escape resolves
// as cancel, focus lands on the safe action, and styling follows the theme.
export default function ConfirmDialog({ Icon, title, message, confirmLabel, cancelLabel, onSettle }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return undefined
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  function settle(decision) {
    const dialog = dialogRef.current
    if (dialog?.open) dialog.close()
    onSettle(decision)
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-title"
      onCancel={event => { event.preventDefault(); settle(false) }}
    >
      <div className="confirm-panel">
        <span className="confirm-icon"><Icon name="edit" size={17} /></span>
        <h2 id="confirm-title">{title}</h2>
        <p>{message}</p>
        <div className="confirm-actions">
          <button type="button" className="button secondary" autoFocus onClick={() => settle(false)}>{cancelLabel}</button>
          <button type="button" className="button dark" onClick={() => settle(true)}>{confirmLabel}</button>
        </div>
      </div>
    </dialog>
  )
}
