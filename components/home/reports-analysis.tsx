import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ArticleMeta, CategoryLabel, SectionHeading } from '@/components/news/editorial'
import { pad, reports, toArabicDigits } from '@/lib/news-data'

export function ReportsAnalysis() {
  const special = reports.find((r) => r.format === 'ملف خاص')!
  const analyses = reports.filter((r) => r.format === 'تحليل')
  const fieldReports = reports.filter((r) => r.format === 'تقرير')

  return (
    <section
      id="reports"
      aria-labelledby="reports-title"
      className="mx-auto max-w-7xl scroll-mt-28 px-4 py-16 md:px-6 md:py-24"
    >
      <SectionHeading id="reports-title" kicker="عمق وسياق" title="تقارير وتحليلات" />
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-muted-foreground">
        <li>
          تقارير <span className="text-signal">{toArabicDigits(fieldReports.length)}</span>
        </li>
        <li>
          تحليلات <span className="text-signal">{toArabicDigits(analyses.length)}</span>
        </li>
        <li>
          ملفات خاصة <span className="text-signal">١</span>
        </li>
      </ul>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-8">
        <article className="group relative min-h-[520px] overflow-hidden bg-navy text-white lg:col-span-7 lg:min-h-[640px]">
          <Link href={`/article/${special.slug}`} className="block h-full">
            <Image
              src={special.image}
              alt="صورة تعبيرية للملف الخاص"
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover opacity-70 transition-transform duration-[1.2s] group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/60 to-navy-deep/10" />
            <div className="absolute top-6 start-6 flex items-center gap-3">
              <CategoryLabel className="px-3 py-1.5">ملف خاص</CategoryLabel>
              <span className="text-xs font-bold text-white/80">سلسلة من ٥ أجزاء</span>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
              <h3 className="max-w-2xl font-display text-3xl font-black leading-[1.4] text-balance md:text-[2.8rem]">
                {special.title}
              </h3>
              <p className="mt-4 max-w-xl leading-relaxed text-white/75">{special.excerpt}</p>
              <div className="mt-8 grid grid-cols-5 gap-2" aria-label="أجزاء الملف">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n}>
                    <div className={n === 1 ? 'h-1 bg-signal' : 'h-1 bg-white/25'} />
                    <span className="mt-2 block text-xs text-white/60">الجزء {pad(n)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <ArticleMeta article={special} tone="dark" showAuthor />
                <span className="flex items-center gap-2 text-sm font-bold">
                  ابدأ القراءة
                  <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </div>
          </Link>
        </article>

        <div className="flex flex-col lg:col-span-5">
          <h3 className="flex items-center justify-between border-b-2 border-ink pb-3 font-display text-xl font-black">
            تحليلات
            <span className="text-xs font-bold text-muted-foreground">أقلام ورؤى</span>
          </h3>
          <ul className="flex flex-1 flex-col divide-y divide-border">
            {analyses.map((a) => (
              <li key={a.slug} className="flex-1">
                <Link href={`/article/${a.slug}`} className="group flex h-full flex-col justify-center gap-4 py-6">
                  <span className="font-display text-6xl leading-[0.5] text-signal" aria-hidden="true">
                    {'”'}
                  </span>
                  <h4 className="font-display text-xl font-bold leading-[1.6] text-balance transition-colors group-hover:text-signal">
                    {a.title.replace('تحليل: ', '')}
                  </h4>
                  <div className="flex items-center gap-3">
                    <span
                      className="flex size-9 items-center justify-center bg-navy font-display text-sm font-bold text-white"
                      aria-hidden="true"
                    >
                      ك
                    </span>
                    <span className="text-sm">
                      <span className="block font-bold">{a.author}</span>
                      <span className="block text-xs text-muted-foreground">{a.authorRole}</span>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
        {fieldReports.map((r, i) => (
          <article key={r.slug} className="group">
            <Link href={`/article/${r.slug}`} className="block">
              <div className="flex items-baseline justify-between border-b border-ink pb-2">
                <span className="font-display text-sm font-bold">تقرير {pad(i + 1)}</span>
                <span className="text-xs text-muted-foreground">{toArabicDigits(r.readTime)} دقيقة</span>
              </div>
              <div className="relative mt-4 aspect-[4/3] overflow-hidden bg-muted">
                <Image
                  src={r.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute bottom-0 start-0 h-1 w-0 bg-signal transition-all duration-500 group-hover:w-full" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold leading-[1.6] text-balance transition-colors group-hover:text-signal">
                {r.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.excerpt}</p>
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}
