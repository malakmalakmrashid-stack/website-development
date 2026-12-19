import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SectionHeading } from '@/components/news/editorial'
import { getEditorPicks } from '@/lib/editor-picks'

export function EditorPicks() {
  const picks = getEditorPicks()
  if (!picks.length) return null

  return (
    <section
      aria-labelledby="editor-picks-title"
      className="mx-auto max-w-7xl px-4 pb-16 md:px-6 md:pb-20"
    >
      <SectionHeading
        id="editor-picks-title"
        kicker="من اختيار المحررة"
        title="اختيارات ملك"
      />

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {picks.map((pick, i) => {
          const external = /^https?:\/\//i.test(pick.link)
          const linkClass =
            'mt-6 inline-flex items-center gap-2 text-sm font-bold text-ink transition-colors hover:text-signal'
          return (
            <article
              key={`${pick.title}-${i}`}
              className="group flex flex-col justify-between border-2 border-ink bg-white p-6"
            >
              <div>
                <span className="text-xs font-bold text-signal">اختيار شخصي</span>
                <h3 className="mt-3 font-display text-xl font-bold leading-[1.6] text-ink text-balance">
                  {pick.title}
                </h3>
                {pick.note && (
                  <p className="mt-3 text-sm leading-[1.9] text-muted-foreground">{pick.note}</p>
                )}
              </div>

              {pick.link &&
                (external ? (
                  <a href={pick.link} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    اقرئي الخبر
                    <ArrowLeft
                      className="size-4 transition-transform group-hover:-translate-x-1"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <Link href={pick.link} className={linkClass}>
                    اقرئي الخبر
                    <ArrowLeft
                      className="size-4 transition-transform group-hover:-translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
            </article>
          )
        })}
      </div>
    </section>
  )
}
