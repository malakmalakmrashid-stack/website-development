import Link from 'next/link'
import { ArrowLeft, Clock } from 'lucide-react'
import { toArabicDigits, type Article } from '@/lib/news-data'
import { cn } from '@/lib/utils'

export function SectionHeading({
  kicker,
  title,
  href,
  linkLabel,
  tone = 'light',
  id,
}: {
  kicker: string
  title: string
  href?: string
  linkLabel?: string
  tone?: 'light' | 'dark'
  id?: string
}) {
  const dark = tone === 'dark'
  return (
    <div
      className={cn(
        'flex flex-wrap items-end justify-between gap-4 border-b-2 pb-4',
        dark ? 'border-white/80' : 'border-ink',
      )}
    >
      <div>
        <span className="flex items-center gap-2 text-xs font-bold text-signal">
          <span className="h-0.5 w-8 bg-signal" aria-hidden="true" />
          {kicker}
        </span>
        <h2
          id={id}
          className={cn(
            'mt-3 font-display text-3xl font-black leading-[1.3] md:text-5xl',
            dark ? 'text-white' : 'text-ink',
          )}
        >
          {title}
        </h2>
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className={cn(
            'group flex items-center gap-2 text-sm font-bold transition-colors hover:text-signal',
            dark ? 'text-white' : 'text-ink',
          )}
        >
          {linkLabel}
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

export function CategoryLabel({
  children,
  variant = 'solid',
  className,
}: {
  children: React.ReactNode
  variant?: 'solid' | 'navy' | 'text' | 'light'
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-bold',
        variant === 'solid' && 'bg-signal px-2.5 py-1 text-white',
        variant === 'navy' && 'bg-navy px-2.5 py-1 text-white',
        variant === 'light' && 'bg-white px-2.5 py-1 text-ink',
        variant === 'text' && 'text-signal',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function ArticleMeta({
  article,
  tone = 'light',
  showAuthor = false,
  className,
}: {
  article: Article
  tone?: 'light' | 'dark'
  showAuthor?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-3 gap-y-1 text-xs',
        tone === 'dark' ? 'text-white/65' : 'text-muted-foreground',
        className,
      )}
    >
      {showAuthor && (
        <>
          <span className={cn('font-bold', tone === 'dark' ? 'text-white' : 'text-ink')}>
            {article.author}
          </span>
          <span aria-hidden="true">·</span>
        </>
      )}
      <time>{article.date}</time>
      <span aria-hidden="true">·</span>
      <span className="flex items-center gap-1">
        <Clock className="size-3" aria-hidden="true" />
        {toArabicDigits(article.readTime)} دقائق قراءة
      </span>
    </div>
  )
}
