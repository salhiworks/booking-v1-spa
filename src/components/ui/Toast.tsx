import { createContext, ReactNode, useCallback, useContext, useState } from 'react'
import { Check, Info, X, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ToastItem {
  id: number
  variant: 'success' | 'error' | 'info'
  message: string
}

interface ToastCtx {
  show: (variant: ToastItem['variant'], message: string) => void
  success: (message: string) => void
  error: (message: string) => void
  info: (message: string) => void
}

const Ctx = createContext<ToastCtx | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const show = useCallback((variant: ToastItem['variant'], message: string) => {
    const id = Date.now() + Math.random()
    setItems((prev) => [...prev, { id, variant, message }])
    setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id))
    }, 3500)
  }, [])

  const value: ToastCtx = {
    show,
    success: (m) => show('success', m),
    error: (m) => show('error', m),
    info: (m) => show('info', m),
  }

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 max-w-sm">
        {items.map((t) => (
          <div
            key={t.id}
            className={cn(
              'animate-fade-up flex items-start gap-3 px-4 py-3.5 rounded-xl border shadow-lift bg-cream-50',
              t.variant === 'success' && 'border-sage-200',
              t.variant === 'error' && 'border-red-200',
              t.variant === 'info' && 'border-clay-200'
            )}
          >
            <div
              className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center shrink-0',
                t.variant === 'success' && 'bg-sage-100 text-sage-500',
                t.variant === 'error' && 'bg-red-50 text-red-600',
                t.variant === 'info' && 'bg-clay-100 text-clay-400'
              )}
            >
              {t.variant === 'success' ? (
                <Check size={14} />
              ) : t.variant === 'error' ? (
                <AlertCircle size={14} />
              ) : (
                <Info size={14} />
              )}
            </div>
            <div
              role={t.variant === 'error' ? 'alert' : 'status'}
              className="text-sm text-olive-700 flex-1 leading-relaxed"
            >
              {t.message}
            </div>
            <button
              onClick={() =>
                setItems((prev) => prev.filter((i) => i.id !== t.id))
              }
              className="text-clay-300 hover:text-olive-700"
              aria-label="Dismiss"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export function useToast() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useToast must be used inside ToastProvider')
  return c
}
