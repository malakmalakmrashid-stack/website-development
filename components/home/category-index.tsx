import Link from 'next/link'
import { categories, getArticlesByCategory, pad, toArabicDigits } from '@/lib/news-data'

const pulses = [
  '0,20 30,20 38,6 46,32 54,14 60,20 100,20',
  '0,20 20,20 28,30 36,4 44,26 52,20 100,20',
  '0,20 40,20 46,10 54,34 62,12 68,20 100,20',
  '0,20 25,20 33,8 41,30 49,16 56,20 100,20',
]

export function CategoryIndex() {
  return (
    <section aria-labelledby="sections-title" className="mt-16 md:mt-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="sections-title" className="font-display text-sm font-bold text-ink">
            أقسام النبض
          </h2>
          <span className="text-xs text-muted-foreground">
            {toArabicDigits(categories.length)} أقسام تحريرية
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-px border border-ink bg-ink sm:grid-cols-4 lg:grid-cols-7">
          {categories.map((c, i) => (
            <li key={c.slug} className="bg-background">
              <Link
                href={`/category/${c.slug}`}
                className="group relative flex h-full flex-col p-5 transition-colors duration-300 hover:bg-navy hover:text-white"
              >
                <span className="text-xs font-bold text-signal">{pad(i + 1)}</span>
                <span className="mt-8 font-display text-2xl font-black">{c.name}</span>
                <span className="mt-1 text-xs text-muted-foreground transition-colors group-hover:text-white/60">
                  {toArabicDigits(getArticlesByCategory(c.slug).length)} قصص جديدة
                </span>
                <svg
                  viewBox="0 0 100 40"
                  className="absolute top-4 end-4 h-6 w-14 opacity-30 transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                >
                  <polyline
                    points={pulses[i % pulses.length]}
                    fill="none"
                    className="stroke-signal"
                    strokeWidth="3"
                  />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
