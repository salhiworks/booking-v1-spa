import { ReactNode, useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 'md',
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  width?: 'sm' | 'md' | 'lg'
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 transition-all duration-300',
        // invisible (after the slide-out) keeps a closed drawer's controls out of the tab order
        open ? 'pointer-events-auto' : 'pointer-events-none invisible'
      )}
      aria-hidden={!open}
    >
      <div
        className={cn(
          'absolute inset-0 bg-espresso-500/40 transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0'
        )}
        onClick={onClose}
      />
      <div
        className={cn(
          'absolute right-0 top-0 bottom-0 bg-cream-50 shadow-lift flex flex-col transition-transform duration-300',
          width === 'sm' && 'w-full max-w-md',
          width === 'md' && 'w-full max-w-xl',
          width === 'lg' && 'w-full max-w-2xl',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex items-start justify-between px-8 py-7 border-b border-clay-100">
          <div>
            <h3 className="font-display text-2xl text-olive-700 leading-tight">
              {title}
            </h3>
            {description && (
              <p className="text-sm text-espresso-300 mt-1.5">{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full hover:bg-cream-100 flex items-center justify-center text-clay-300 hover:text-olive-700 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-8 py-7">{children}</div>
        {footer && (
          <div className="px-8 py-5 border-t border-clay-100 bg-cream-100/50 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
