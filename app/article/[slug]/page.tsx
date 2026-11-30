import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Clock, CalendarDays } from 'lucide-react'
import { ArticleCard } from '@/components/news/article-card'
import { CategoryLabel, SectionHeading } from '@/components/news/editorial'
import { ShareButtons } from '@/components/article/share-buttons'
import { ReadingProgress } from '@/components/article/reading-progress'
import { allArticles, categoryName, getArticle, getRelated, pad, toArabicDigits } from '@/lib/news-data'

export function generateStaticParams() {
  return allArticles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = getArticle(slug)
  if (!article) return {}
  return { title: article.title, description: article.subtitle }
}

const paragraph =
  'هذه فقرة تجريبية من نص المقال تُستبدل بالمحتوى الفعلي عند النشر. يُكتب هنا متن القصة بلغة صحفية واضحة، تبدأ بالمعلومة الأهم ثم تنتقل إلى التفاصيل والسياق، مع الحرص على الدقة ونسبة المعلومات إلى مصادرها.'
const paragraph2 =
  'فقرة إضافية بديلة تشرح خلفية الحدث وتربطه بما سبقه من تطورات، وتعرض وجهات النظر المختلفة بإنصاف. يمكن أن تتضمن أرقاماً وبيانات تدعم السرد، أو اقتباسات من أطراف معنية بالقصة.'

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = getArticle(slug)
  if (!article) notFound()

  const related = getRelated(article, 3)
  const mostRead = allArticles.filter((a) => a.slug !== article.slug).slice(5, 10)
  const category = categoryName(article.category)

  return (
    <>
      <ReadingProgress />
      <article className="mx-auto max-w-7xl px-4 pt-8 md:px-6 md:pt-12">
        <nav aria-label="مسار التنقل" className="text-xs text-muted-foreground">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-signal">
                الرئيسية
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`/category/${article.category}`} className="hover:text-signal">
                {category}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {article.format}
            </li>
          </ol>
        </nav>

        <header className="mt-8 max-w-4xl">
          <div className="flex items-center gap-2">
            <CategoryLabel className="px-3 py-1.5">{category}</CategoryLabel>
            <CategoryLabel variant="navy" className="px-3 py-1.5">
              {article.format}
            </CategoryLabel>
          </div>
          <h1 className="rise mt-6 font-display text-[2rem] font-black leading-[1.4] text-ink text-balance md:text-5xl md:leading-[1.35] lg:text-6xl">
            {article.title}
          </h1>
          <p className="rise mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground [animation-delay:120ms] md:text-xl">
            {article.subtitle}
          </p>
        </header>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-6 border-y border-ink py-4">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <span
                className="flex size-11 items-center justify-center bg-navy font-display font-bold text-white"
                aria-hidden="true"
              >
                ك
              </span>
              <span>
                <span className="block text-sm font-bold">{article.author}</span>
                <span className="block text-xs text-muted-foreground">{article.authorRole}</span>
              </span>
            </div>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarDays className="size-4" aria-hidden="true" />
              <time>{article.date}</time>
            </span>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="size-4" aria-hidden="true" />
              {toArabicDigits(article.readTime)} دقائق قراءة
            </span>
          </div>
          <ShareButtons title={article.title} />
        </div>

        <figure className="mt-8">
          <div className="relative aspect-[16/9] overflow-hidden bg-navy">
            <Image
              src={article.image}
              alt="صورة تعبيرية مرافقة للمقال"
              fill
              priority
              sizes="(min-width: 1280px) 1232px, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
            <span className="mt-1.5 size-2 shrink-0 bg-signal" aria-hidden="true" />
            وصف الصورة يُكتب هنا. — المصدر: نبض الحدث
          </figcaption>
        </figure>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <aside className="hidden lg:col-span-1 lg:block" aria-label="مشاركة المقال">
            <div className="sticky top-36">
              <ShareButtons title={article.title} orientation="vertical" />
            </div>
          </aside>

          <div className="lg:col-span-7">
            <div className="max-w-none text-[1.15rem] leading-[2.1] text-ink/90">
              <p className="first-letter:float-right first-letter:me-3 first-letter:font-display first-letter:text-7xl first-letter:font-black first-letter:leading-[0.9] first-letter:text-signal">
                {paragraph}
              </p>
              <p className="mt-6">{paragraph2}</p>

              <h2 className="mt-12 font-display text-2xl font-black leading-[1.5] text-ink md:text-3xl">
                عنوان فرعي داخل المقال
              </h2>
              <p className="mt-4">{paragraph}</p>

              <blockquote className="my-10 border-s-4 border-signal bg-paper-deep px-6 py-8 md:px-8">
                <p className="font-display text-2xl font-bold leading-[1.7] text-navy md:text-[1.7rem]">
                  {'«اقتباس تجريبي بارز من نص المقال يُبرز فكرة محورية في القصة.»'}
                </p>
                <footer className="mt-4 text-sm text-muted-foreground">— صاحب الاقتباس، الصفة</footer>
              </blockquote>

              <p>{paragraph2}</p>

              <aside className="my-10 bg-navy p-6 text-white md:p-8" aria-label="حقائق سريعة">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                  <span className="h-0.5 w-6 bg-signal" aria-hidden="true" />
                  حقائق سريعة
                </h3>
                <ul className="mt-5 grid gap-6 sm:grid-cols-3">
                  {['معلومة رقمية أولى', 'معلومة رقمية ثانية', 'معلومة رقمية ثالثة'].map((label, i) => (
                    <li key={label}>
                      <span className="block font-display text-4xl font-black text-signal">{pad((i + 1) * 12)}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-white/70">{label}</span>
                    </li>
                  ))}
                </ul>
              </aside>

              <h2 className="mt-12 font-display text-2xl font-black leading-[1.5] text-ink md:text-3xl">
                عنوان فرعي ثانٍ
              </h2>
              <p className="mt-4">{paragraph}</p>
              <p className="mt-6">{paragraph2}</p>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-ink pt-6">
              <span className="me-2 text-sm font-bold">وسوم:</span>
              {[category, article.format, 'وسم تجريبي', 'وسم آخر'].map((tag) => (
                <span key={tag} className="border border-ink/20 px-3 py-1 text-sm">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between gap-4 lg:hidden">
              <span className="text-sm font-bold">شارك المقال</span>
              <ShareButtons title={article.title} />
            </div>
          </div>

          <aside className="lg:col-span-4" aria-labelledby="most-read">
            <div className="sticky top-36">
              <h2 id="most-read" className="border-b-2 border-ink pb-3 font-display text-xl font-black">
                الأكثر قراءة
              </h2>
              <ol className="divide-y divide-border">
                {mostRead.map((a, i) => (
                  <li key={a.slug}>
                    <Link href={`/article/${a.slug}`} className="group flex gap-4 py-4">
                      <span className="text-stroke w-10 shrink-0 font-display text-4xl font-black leading-none text-navy group-hover:text-signal">
                        {pad(i + 1)}
                      </span>
                      <span className="text-[15px] font-bold leading-[1.7] transition-colors group-hover:text-signal">
                        {a.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </article>

      <section aria-labelledby="related-title" className="mt-20 bg-paper-deep py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <SectionHeading id="related-title" kicker="اقرأ أيضاً" title="مقالات ذات صلة" />
          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {related.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
