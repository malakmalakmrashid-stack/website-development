import Link from 'next/link'
import { cn } from '@/lib/utils'

export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('shrink-0', className)} aria-hidden="true">
      <rect width="40" height="40" className={inverted ? 'fill-white' : 'fill-navy'} />
      <path d="M0 22 H40" className={inverted ? 'stroke-navy/15' : 'stroke-white/15'} strokeWidth="1" />
      <polyline
        points="5,22 13,22 17,11 22,31 26,17 29,22 35,22"
        fill="none"
        className="pulse-line stroke-signal"
        strokeWidth="3.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  )
}

export function Logo({
  inverted = false,
  showTagline = true,
  className,
}: {
  inverted?: boolean
  showTagline?: boolean
  className?: string
}) {
  return (
    <Link
      href="/"
      className={cn('group flex items-center gap-3', className)}
      aria-label="نبض الحدث — الصفحة الرئيسية"
    >
      <LogoMark className="size-10 md:size-11" inverted={inverted} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-2xl font-black tracking-tight md:text-[1.7rem]',
            inverted ? 'text-white' : 'text-navy',
          )}
        >
          نبض الحدث
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1.5 text-[11px] font-medium',
              inverted ? 'text-white/60' : 'text-muted-foreground',
            )}
          >
            كل حدث له نبض.
          </span>
        )}
      </span>
    </Link>
  )
}
