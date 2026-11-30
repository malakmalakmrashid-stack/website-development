import { breakingNews } from '@/lib/news-data'

function TickerGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {breakingNews.map((item, i) => (
        <li key={i} className="flex items-center gap-5 whitespace-nowrap px-6 text-sm font-medium">
          <span className="size-1.5 rotate-45 bg-white" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  )
}

export function BreakingTicker() {
  return (
    <section aria-label="أخبار عاجلة" className="bg-signal text-white">
      <div className="mx-auto flex max-w-7xl items-stretch md:px-6">
        <div className="relative z-10 flex shrink-0 items-center gap-2.5 bg-navy-deep px-4 py-2.5 font-display text-sm font-bold md:px-5">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping bg-signal opacity-80" />
            <span className="relative inline-flex size-2 bg-signal" />
          </span>
          عاجل
        </div>
        <div className="relative flex-1 overflow-hidden">
          <div className="ticker-track flex w-max">
            <TickerGroup />
            <TickerGroup hidden />
          </div>
          <div className="pointer-events-none absolute inset-y-0 start-0 w-8 bg-gradient-to-l from-signal to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 end-0 w-12 bg-gradient-to-r from-signal to-transparent" />
        </div>
      </div>
    </section>
  )
}
