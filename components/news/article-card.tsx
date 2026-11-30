import Image from 'next/image'
import Link from 'next/link'
import { ArticleMeta, CategoryLabel } from '@/components/news/editorial'
import { categoryName, type Article } from '@/lib/news-data'
import { cn } from '@/lib/utils'

type Variant = 'lead' | 'standard' | 'compact' | 'text' | 'horizontal' | 'overlay'

const imageHover = 'object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]'
const titleHover = 'transition-colors duration-300 group-hover:text-signal'

export function ArticleCard({
  article,
  variant = 'standard',
  priority = false,
  className,
}: {
  article: Article
  variant?: Variant
  priority?: boolean
  className?: string
}) {
  const href = `/article/${article.slug}`
  const category = categoryName(article.category)

  if (variant === 'overlay') {
    return (
      <article className={cn('group relative overflow-hidden bg-navy', className)}>
        <Link href={href} className="block h-full">
          <div className="relative aspect-[3/4] h-full w-full">
            <Image
              src={article.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, 100vw"
              className={cn(imageHover, 'opacity-80')}
              priority={priority}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <CategoryLabel>{category}</CategoryLabel>
              <h3 className="mt-4 font-display text-2xl font-bold leading-[1.45] text-white text-balance">
                {article.title}
              </h3>
              <ArticleMeta article={article} tone="dark" className="mt-4" />
            </div>
          </div>
        </Link>
      </article>
    )
  }

  if (variant === 'text') {
    return (
      <article className={cn('group border-t-2 border-ink pt-4', className)}>
        <Link href={href} className="block">
          <CategoryLabel variant="text">{category}</CategoryLabel>
          <h3 className={cn('mt-2 font-display text-lg font-bold leading-[1.6] text-balance', titleHover)}>
            {article.title}
          </h3>
          <ArticleMeta article={article} className="mt-3" />
        </Link>
      </article>
    )
  }

  if (variant === 'compact') {
    return (
      <article className={cn('group', className)}>
        <Link href={href} className="flex items-start gap-4">
          <div className="relative size-20 shrink-0 overflow-hidden bg-muted md:size-24">
            <Image src={article.image} alt="" fill sizes="96px" className={imageHover} />
          </div>
          <div className="min-w-0">
            <CategoryLabel variant="text">{category}</CategoryLabel>
            <h3 className={cn('mt-1 text-[15px] font-bold leading-[1.7] line-clamp-3', titleHover)}>
              {article.title}
            </h3>
            <span className="mt-1 block text-xs text-muted-foreground">{article.time}</span>
          </div>
        </Link>
      </article>
    )
  }

  if (variant === 'horizontal') {
    return (
      <article className={cn('group', className)}>
        <Link href={href} className="grid items-center gap-6 md:grid-cols-2">
          <div className="relative aspect-[3/2] overflow-hidden bg-muted">
            <Image src={article.image} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className={imageHover} />
          </div>
          <div>
            <CategoryLabel variant="text">{category}</CategoryLabel>
            <h3 className={cn('mt-2 font-display text-2xl font-bold leading-[1.5] text-balance', titleHover)}>
              {article.title}
            </h3>
            <p className="mt-3 leading-relaxed text-muted-foreground">{article.excerpt}</p>
            <ArticleMeta article={article} className="mt-4" />
          </div>
        </Link>
      </article>
    )
  }

  const isLead = variant === 'lead'

  return (
    <article className={cn('group', className)}>
      <Link href={href} className="block">
        <div
          className={cn(
            'relative overflow-hidden bg-muted',
            isLead ? 'aspect-[4/3] md:aspect-[16/11]' : 'aspect-[3/2]',
          )}
        >
          <Image
            src={article.image}
            alt=""
            fill
            sizes={isLead ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 100vw'}
            className={imageHover}
            priority={priority}
          />
          {isLead && (
            <div className="absolute top-0 start-0">
              <CategoryLabel className="px-3 py-1.5">{category}</CategoryLabel>
            </div>
          )}
        </div>
        <div className={cn(isLead ? 'mt-5' : 'mt-4')}>
          {!isLead && <CategoryLabel variant="text">{category}</CategoryLabel>}
          <h3
            className={cn(
              'font-display font-bold text-balance',
              isLead ? 'text-2xl leading-[1.45] md:text-[2.1rem]' : 'mt-1.5 text-lg leading-[1.6]',
              titleHover,
            )}
          >
            {article.title}
          </h3>
          <p
            className={cn(
              'mt-3 text-muted-foreground',
              isLead ? 'text-base leading-relaxed md:text-lg' : 'line-clamp-2 text-sm leading-relaxed',
            )}
          >
            {article.excerpt}
          </p>
          <ArticleMeta article={article} showAuthor={isLead} className="mt-4" />
        </div>
      </Link>
    </article>
  )
}
