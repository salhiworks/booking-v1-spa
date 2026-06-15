import { cn } from '@/lib/utils'

export function Logo({
  className,
  variant = 'dark',
}: {
  className?: string
  variant?: 'dark' | 'light'
}) {
  const tone = variant === 'light' ? 'text-cream-50' : 'text-olive-600'
  const accent = variant === 'light' ? 'text-gold-200' : 'text-gold-300'
  return (
    <div className={cn('flex items-center gap-2.5 select-none', className)}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={cn('h-7 w-7', accent)}
        aria-hidden
      >
        <path
          d="M16 2C16 12 8 14 4 16C8 18 16 20 16 30C16 20 24 18 28 16C24 14 16 12 16 2Z"
          fill="currentColor"
          opacity="0.9"
        />
        <circle cx="16" cy="16" r="2.4" fill="#fbf8f3" />
      </svg>
      <div className="leading-none">
        <div className={cn('font-display text-2xl tracking-wide', tone)}>Serenity</div>
        <div
          className={cn(
            'text-[9px] uppercase tracking-wider-2 mt-0.5 font-medium',
            variant === 'light' ? 'text-cream-200/80' : 'text-clay-300'
          )}
        >
          Wellness · Est. 2014
        </div>
      </div>
    </div>
  )
}
