import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SectionHeading } from '@/components/news/editorial'
import { categories, getArticlesByCategory, pad } from '@/lib/news-data'

export function CategorySections() {
  const featured = categories.filter((c) => c.slug !== 'news')

  return (
    <section aria-labelledby="desks-title" className="bg-paper-deep py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading id="desks-title" kicker="من غرف التحرير" title="نبض الأقسام" />

        <div className="mt-10 grid gap-px border border-ink/15 bg-ink/15 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((category) => {
            const [lead, ...rest] = getArticlesByCategory(category.slug)
            const index = categories.findIndex((c) => c.slug === category.slug)
            return (
              <div key={category.slug} className="flex flex-col bg-background p-6">
                <div className="flex items-center justify-between">
                  <Link
                    href={`/category/${category.slug}`}
                    className="group flex items-baseline gap-3"
                  >
                    <span className="text-xs font-bold text-signal">{pad(index + 1)}</span>
                    <h3 className="font-display text-2xl font-black transition-colors group-hover:text-signal">
                      {category.name}
                    </h3>
                  </Link>
                  <Link
                    href={`/category/${category.slug}`}
                    className="flex size-9 items-center justify-center border border-ink transition-colors hover:border-signal hover:bg-signal hover:text-white"
                    aria-label={`المزيد من ${category.name}`}
                  >
                    <ArrowLeft className="size-4" />
                  </Link>
                </div>

                <Link href={`/article/${lead.slug}`} className="group mt-5 block">
                  <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                    <Image
                      src={lead.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover grayscale-[35%] transition-all duration-700 group-hover:scale-[1.04] group-hover:grayscale-0"
                    />
                  </div>
                  <h4 className="mt-4 font-display text-lg font-bold leading-[1.6] text-balance transition-colors group-hover:text-signal">
                    {lead.title}
                  </h4>
                </Link>

                <ul className="mt-4 flex flex-col divide-y divide-border border-t border-border">
                  {rest.slice(0, 2).map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={`/article/${a.slug}`}
                        className="flex items-start gap-3 py-3 text-sm font-semibold leading-[1.7] transition-colors hover:text-signal"
                      >
                        <span className="mt-2.5 size-1.5 shrink-0 bg-signal" aria-hidden="true" />
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
