import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Activity } from 'lucide-react'
import { ArticleMeta, CategoryLabel } from '@/components/news/editorial'
import { categoryName, getArticle, pad, type Article } from '@/lib/news-data'

const sideSlugs = ['politics-1', 'economy-1', 'technology-1', 'sports-1']

export function Hero() {
  const lead = getArticle('news-1') as Article
  const side = sideSlugs.map((s) => getArticle(s)).filter(Boolean) as Article[]

  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-7xl px-4 pt-8 md:px-6 md:pt-12">
      <div className="mb-6 flex items-center justify-between border-b border-ink pb-3 text-xs">
        <span className="flex items-center gap-2 font-display font-bold text-ink">
          <span className="size-2 bg-signal" aria-hidden="true" />
          قصة الغلاف
        </span>
        <span className="text-muted-foreground">العدد ٠٠١ · تحديث مستمر</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <article className="group relative lg:col-span-8">
          <Link href={`/article/${lead.slug}`} className="block">
            <div className="relative aspect-[4/3] overflow-hidden bg-navy md:aspect-[16/10]">
              <Image
                src={lead.image}
                alt="صورة تعبيرية للقصة الرئيسية"
                fill
                priority
                sizes="(min-width: 1024px) 66vw, 100vw"
                className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/70 via-transparent to-transparent" />
              <div className="absolute top-0 start-0 flex">
                <CategoryLabel className="px-3 py-2">{categoryName(lead.category)}</CategoryLabel>
                <CategoryLabel variant="light" className="px-3 py-2">
                  قصة رئيسية
                </CategoryLabel>
              </div>
              <span
                className="absolute bottom-8 end-6 hidden font-display text-[7rem] font-black leading-none text-white/15 md:block"
                aria-hidden="true"
              >
                ٠١
              </span>
            </div>

            <div className="relative z-10 -mt-16 me-4 border-s-4 border-signal bg-background p-5 shadow-[0_-1px_0_0_var(--ink)] md:-mt-32 md:me-28 md:p-8">
              <h1
                id="hero-title"
                className="rise font-display text-[1.9rem] font-black leading-[1.4] text-ink text-balance transition-colors group-hover:text-navy md:text-5xl md:leading-[1.35] lg:text-[3.4rem]"
              >
                {lead.title}
              </h1>
              <p className="rise mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground [animation-delay:120ms] md:text-lg">
                {lead.subtitle}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <ArticleMeta article={lead} showAuthor />
                <span className="flex items-center gap-2 text-sm font-bold text-signal">
                  اقرأ القصة كاملة
                  <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </div>
          </Link>
        </article>

        <aside aria-labelledby="top-stories" className="lg:col-span-4">
          <div className="flex items-center justify-between border-b-2 border-ink pb-3">
            <h2 id="top-stories" className="font-display text-xl font-black">
              الأبرز الآن
            </h2>
            <Activity className="size-5 text-signal" aria-hidden="true" />
          </div>
          <ol className="divide-y divide-border">
            {side.map((article, i) => (
              <li key={article.slug}>
                <Link href={`/article/${article.slug}`} className="group flex gap-4 py-5">
                  <span
                    className="text-stroke w-12 shrink-0 font-display text-5xl font-black leading-none text-navy transition-colors group-hover:text-signal"
                    aria-hidden="true"
                  >
                    {pad(i + 2)}
                  </span>
                  <div>
                    <CategoryLabel variant="text">{categoryName(article.category)}</CategoryLabel>
                    <h3 className="mt-1 font-bold leading-[1.7] transition-colors group-hover:text-signal">
                      {article.title}
                    </h3>
                    <span className="mt-1 block text-xs text-muted-foreground">{article.time}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ol>

          <Link
            href="/#newsletter"
            className="group relative mt-4 block overflow-hidden bg-navy p-6 text-white"
          >
            <svg
              viewBox="0 0 300 60"
              className="absolute inset-x-0 bottom-0 h-16 w-full opacity-30"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polyline
                points="0,40 60,40 80,40 95,12 112,55 128,25 140,40 300,40"
                fill="none"
                className="stroke-signal"
                strokeWidth="2"
              />
            </svg>
            <span className="relative text-xs font-bold text-signal">النشرة الصباحية</span>
            <p className="relative mt-2 font-display text-xl font-bold leading-[1.6]">
              ابدأ يومك بنبض الأحداث، في خمس دقائق.
            </p>
            <span className="relative mt-4 flex items-center gap-2 text-sm font-bold">
              اشترك مجاناً
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        </aside>
      </div>
    </section>
  )
}
