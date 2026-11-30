import Link from 'next/link'
import { ArticleCard } from '@/components/news/article-card'
import { SectionHeading } from '@/components/news/editorial'
import { categoryName, getArticle, type Article } from '@/lib/news-data'

const pick = (slugs: string[]) => slugs.map((s) => getArticle(s)).filter(Boolean) as Article[]

export function LatestNews() {
  const [lead] = pick(['society-1'])
  const middle = pick(['culture-1', 'economy-2'])
  const timeline = pick(['news-2', 'politics-2', 'technology-2', 'sports-2', 'news-3'])
  const bottom = pick(['society-2', 'technology-3', 'culture-2', 'sports-3'])

  return (
    <section aria-labelledby="latest-title" className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
      <SectionHeading
        id="latest-title"
        kicker="تحديث مستمر"
        title="آخر الأخبار"
        href="/category/news"
        linkLabel="كل الأخبار"
      />

      <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-12">
        <div className="md:col-span-2 lg:col-span-6">
          <ArticleCard article={lead} variant="lead" />
        </div>

        <div className="flex flex-col gap-10 lg:col-span-3">
          {middle.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>

        <div className="lg:col-span-3">
          <div className="flex items-center justify-between bg-ink px-4 py-2.5 text-white">
            <h3 className="font-display text-sm font-bold">الخط الزمني</h3>
            <span className="flex items-center gap-1.5 text-xs">
              <span className="size-1.5 animate-pulse bg-signal" aria-hidden="true" />
              مباشر
            </span>
          </div>
          <ol className="relative mt-2 border-s border-ink/20 ps-5">
            {timeline.map((a) => (
              <li key={a.slug} className="relative py-4">
                <span
                  className="absolute top-[1.45rem] -start-[1.6rem] size-2.5 border-2 border-background bg-signal"
                  aria-hidden="true"
                />
                <span className="text-xs font-bold text-signal">{a.time}</span>
                <Link
                  href={`/article/${a.slug}`}
                  className="mt-1 block text-[15px] font-bold leading-[1.7] transition-colors hover:text-signal"
                >
                  {a.title}
                </Link>
                <span className="mt-1 block text-xs text-muted-foreground">{categoryName(a.category)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-14 grid gap-8 border-t-2 border-ink pt-8 sm:grid-cols-2 lg:grid-cols-4">
        {bottom.map((a) => (
          <ArticleCard key={a.slug} article={a} variant="compact" />
        ))}
      </div>
    </section>
  )
}
