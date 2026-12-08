import { createPortal } from 'react'
import { useEffect } from 'react'
import { X } from 'lucide-react'

function SadboardContent({ isOpen, onClose, title = 'Something went wrong', message, children }) {
  if (!isOpen) return null

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sadboard-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-md bg-shell-surface dark:bg-dark-surface rounded-xl border border-hairline dark:border-dark-outline shadow-[0_24px_60px_-15px_rgba(36,33,69,0.4)] overflow-hidden animate-in fade-in-0 zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-gutter-lg border-b border-hairline dark:border-dark-outline">
          <h2 id="sadboard-title" className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-soft-lavender dark:hover:bg-dark-primary-container hover:text-electric-indigo transition-colors duration-[120ms] flex items-center justify-center"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-gutter-lg">
          {message && (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {message}
            </p>
          )}
          {children}
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default function Sadboard({ isOpen, onClose, title, message, children }) {
  useEffect(() => {
    if (!isOpen) return
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  return (
    <SadboardContent isOpen={isOpen} onClose={onClose} title={title} message={message}>
      {children}
    </SadboardContent>
  )
}