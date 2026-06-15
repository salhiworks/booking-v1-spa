import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'dark',
  children,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  tone?: 'dark' | 'light'
  children?: ReactNode
}) {
  return (
    <div
      className={cn(
        'max-w-3xl',
        align === 'center' && 'mx-auto text-center',
        tone === 'light' ? 'text-cream-50' : 'text-olive-700'
      )}
    >
      {eyebrow && (
        <div
          className={cn(
            'inline-flex items-center gap-3 mb-5',
            align === 'center' && 'justify-center'
          )}
        >
          <span className="h-px w-8 bg-gradient-to-r from-transparent via-gold-300 to-gold-300" />
          <span
            className={cn(
              'text-[11px] font-medium uppercase tracking-wider-2',
              tone === 'light' ? 'text-gold-200' : 'text-gold-400'
            )}
          >
            {eyebrow}
          </span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent via-gold-300 to-gold-300" />
        </div>
      )}
      <h2
        className={cn(
          'font-display text-4xl md:text-5xl lg:text-[3.5rem] leading-[1.05] tracking-tight',
          tone === 'light' ? 'text-cream-50' : 'text-olive-700'
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-6 text-base md:text-lg leading-relaxed',
            tone === 'light' ? 'text-cream-100/80' : 'text-espresso-300'
          )}
        >
          {description}
        </p>
      )}
      {children}
    </div>
  )
}
