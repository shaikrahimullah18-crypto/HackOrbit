import { CheckCircle2, X } from 'lucide-react'
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

const ToastContext = createContext<(message: string) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('')
  const timer = useRef<number>(undefined)
  const toast = useCallback((next: string) => {
    window.clearTimeout(timer.current)
    setMessage(next)
    timer.current = window.setTimeout(() => setMessage(''), 4500)
  }, [])

  return (
    <ToastContext value={toast}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 lg:bottom-6">
        {message && (
          <div className="glass pointer-events-auto flex max-w-md items-center gap-3 rounded-full bg-space-900/90 py-2 pr-2 pl-5 text-sm font-medium text-white">
            <CheckCircle2 aria-hidden className="size-5 shrink-0 text-good" />
            <span>{message}</span>
            <button className="grid size-9 place-items-center rounded-full hover:bg-accent-soft" onClick={() => setMessage('')} aria-label="Dismiss message">
              <X aria-hidden className="size-4" />
            </button>
          </div>
        )}
      </div>
    </ToastContext>
  )
}

export const useToast = () => useContext(ToastContext)
