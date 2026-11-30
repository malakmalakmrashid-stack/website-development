import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleCard } from '@/components/news/article-card'
import { SectionHeading } from '@/components/news/editorial'
import { categories, getArticlesByCategory, getCategory, pad, toArabicDigits, allArticles } from '@/lib/news-data'
import { cn } from '@/lib/utils'

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const category = getCategory(slug)
  if (!category) return {}
  return { title: category.name, description: category.description }
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const category = getCategory(slug)
  if (!category) notFound()

  const index = categories.findIndex((c) => c.slug === category.slug)
  const items = getArticlesByCategory(category.slug)
  const [lead, second, third, ...rest] = items
  const more = allArticles.filter((a) => a.category !== category.slug).slice(index * 2, index * 2 + 6)

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="bg-grid-ink pointer-events-none absolute inset-0" aria-hidden="true" />
        <span
          className="text-stroke pointer-events-none absolute -bottom-10 end-0 select-none font-display text-[12rem] font-black leading-none text-navy/15 md:text-[20rem]"
          aria-hidden="true"
        >
          {pad(index + 1)}
        </span>
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-12 md:px-6 md:pb-14 md:pt-16">
          <nav aria-label="مسار التنقل" className="text-xs text-muted-foreground">
            <Link href="/" className="hover:text-signal">
              الرئيسية
            </Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="text-ink" aria-current="page">
              {category.name}
            </span>
          </nav>
          <span className="mt-8 flex items-center gap-2 text-xs font-bold text-signal">
            <span className="h-0.5 w-8 bg-signal" aria-hidden="true" />
            القسم {pad(index + 1)}
          </span>
          <h1 className="rise mt-3 font-display text-6xl font-black leading-[1.2] text-ink md:text-8xl">
            {category.name}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{category.description}</p>
          <p className="mt-4 text-sm font-bold">
            {toArabicDigits(items.length)} قصص منشورة · آخر تحديث {items[0]?.time}
          </p>
        </div>
        <nav aria-label="الأقسام" className="relative border-t border-ink/15 bg-background/80">
          <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 md:px-6">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  aria-current={c.slug === category.slug ? 'page' : undefined}
                  className={cn(
                    'block whitespace-nowrap border-b-[3px] px-4 py-3 text-sm font-bold transition-colors',
                    c.slug === category.slug
                      ? 'border-signal text-signal'
                      : 'border-transparent text-muted-foreground hover:text-ink',
                  )}
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section aria-label={`أبرز قصص ${category.name}`} className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {lead && (
            <div className="lg:col-span-8">
              <ArticleCard article={lead} variant="lead" priority />
            </div>
          )}
          <div className="flex flex-col gap-10 lg:col-span-4">
            {[second, third].filter(Boolean).map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>

        {rest.length > 0 && (
          <div className="mt-14 grid gap-8 md:grid-cols-2">
            {rest.map((a) => (
              <ArticleCard key={a.slug} article={a} variant="text" />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="more-title" className="bg-paper-deep py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <SectionHeading id="more-title" kicker="من أقسام أخرى" title="قد يهمك أيضاً" />
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((a) => (
              <ArticleCard key={a.slug} article={a} variant="compact" />
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              className="border-2 border-ink px-8 py-3 text-sm font-bold transition-colors hover:bg-ink hover:text-white"
            >
              تحميل المزيد
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
