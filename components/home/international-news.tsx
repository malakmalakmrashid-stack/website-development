import { Suspense } from 'react'
import { ArrowUpLeft, Globe2, ShieldCheck } from 'lucide-react'
import { SectionHeading } from '@/components/news/editorial'
import {
  getInternationalNews,
  INTERNATIONAL_REVALIDATE_SECONDS,
  MAX_INTERNATIONAL_STORIES,
  type InternationalStory,
} from '@/lib/international-news'
import { toArabicDigits } from '@/lib/news-data'
import { cn } from '@/lib/utils'

const timeFormatter = new Intl.DateTimeFormat('ar-EG', {
  timeZone: 'Africa/Cairo',
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
})

function StoryMeta({ story }: { story: InternationalStory }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/65">
      <span className="bg-white px-2 py-0.5 font-bold text-ink">{story.source.name}</span>
      <time dateTime={story.publishedAt}>{timeFormatter.format(new Date(story.publishedAt))}</time>
      {story.corroboratedBy.length > 0 && (
        <span className="flex items-center gap-1 text-white/80">
          <ShieldCheck className="size-3.5 text-signal" aria-hidden="true" />
          {'تؤكده أيضاً: '}
          {story.corroboratedBy.join('، ')}
        </span>
      )}
    </div>
  )
}

function ExternalLabel() {
  return <span className="sr-only"> (يفتح موقع المصدر في نافذة جديدة)</span>
}

function LeadStory({ story }: { story: InternationalStory }) {
  return (
    <article className="group">
      <a href={story.url} target="_blank" rel="noopener noreferrer" className="block">
        {story.image && (
          <div className="relative aspect-[16/10] overflow-hidden bg-navy">
            <img
              src={story.image}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          </div>
        )}
        <h3 className="mt-5 font-display text-2xl font-bold leading-[1.5] text-white text-balance transition-colors group-hover:text-signal md:text-3xl">
          {story.title}
          <ExternalLabel />
        </h3>
        {story.summary && (
          <p className="mt-3 line-clamp-3 leading-relaxed text-white/75 md:text-lg">{story.summary}</p>
        )}
      </a>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <StoryMeta story={story} />
        <a
          href={story.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs font-bold text-white transition-colors hover:text-signal"
        >
          اقرأ الخبر الأصلي
          <ArrowUpLeft className="size-3.5" aria-hidden="true" />
          <ExternalLabel />
        </a>
      </div>
    </article>
  )
}

function ListStory({ story, index }: { story: InternationalStory; index: number }) {
  return (
    <li className="group border-t border-white/15 py-5 first:border-t-0 first:pt-0">
      <article className="flex gap-4">
        <span className="font-display text-3xl font-black leading-none text-signal" aria-hidden="true">
          {toArabicDigits(index + 2)}
        </span>
        <div className="min-w-0 flex-1">
          <a href={story.url} target="_blank" rel="noopener noreferrer" className="block">
            <h3 className="font-display text-lg font-bold leading-[1.6] text-white text-balance transition-colors group-hover:text-signal">
              {story.title}
              <ExternalLabel />
            </h3>
            {story.summary && (
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/65">{story.summary}</p>
            )}
          </a>
          <div className="mt-3">
            <StoryMeta story={story} />
          </div>
        </div>
        {story.image && (
          <div className="relative hidden size-20 shrink-0 overflow-hidden bg-navy sm:block md:size-24">
            <img src={story.image} alt="" loading="lazy" className="size-full object-cover" />
          </div>
        )}
      </article>
    </li>
  )
}

async function InternationalStories() {
  const stories = (await getInternationalNews()).slice(0, MAX_INTERNATIONAL_STORIES)

  if (stories.length === 0) {
    return (
      <p className="mt-10 border border-white/15 p-6 text-center text-white/70">
        تعذّر تحميل الأخبار العالمية حالياً، وستُحدَّث تلقائياً خلال دقائق.
      </p>
    )
  }

  const [lead, ...rest] = stories

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-12">
      <div className={cn(rest.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12')}>
        <LeadStory story={lead} />
      </div>
      {rest.length > 0 && (
        <ol className="lg:col-span-5">
          {rest.map((story, i) => (
            <ListStory key={story.id} story={story} index={i} />
          ))}
        </ol>
      )}
    </div>
  )
}

function StoriesSkeleton() {
  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-12" aria-hidden="true">
      <div className="lg:col-span-7">
        <div className="aspect-[16/10] animate-pulse bg-white/10" />
        <div className="mt-5 h-8 w-4/5 animate-pulse bg-white/10" />
        <div className="mt-3 h-4 w-full animate-pulse bg-white/10" />
      </div>
      <div className="flex flex-col gap-6 lg:col-span-5">
        {Array.from({ length: MAX_INTERNATIONAL_STORIES - 1 }, (_, i) => (
          <div key={i} className="h-20 animate-pulse bg-white/10" />
        ))}
      </div>
    </div>
  )
}

export function InternationalNews() {
  const minutes = toArabicDigits(INTERNATIONAL_REVALIDATE_SECONDS / 60)

  return (
    <section id="world" aria-labelledby="world-title" className="scroll-mt-28 bg-navy-deep text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <SectionHeading id="world-title" kicker="من مصادر دولية موثوقة" title="أخبار عالمية" tone="dark" />
        <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-white/65">
          <Globe2 className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden="true" />
          {`أبرز ${toArabicDigits(MAX_INTERNATIONAL_STORIES)} أحداث دولية من بي بي سي عربي ومؤسسات إخبارية دولية موثوقة، تُحدَّث تلقائياً كل ${minutes} دقيقة مع رابط للخبر الأصلي.`}
        </p>
        <Suspense fallback={<StoriesSkeleton />}>
          <InternationalStories />
        </Suspense>
      </div>
    </section>
  )
}
