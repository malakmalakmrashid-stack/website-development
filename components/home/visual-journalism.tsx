'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { ArrowLeft, BarChart3, Images, LineChart, MapPin } from 'lucide-react'
import { SectionHeading } from '@/components/news/editorial'
import { pad, toArabicDigits } from '@/lib/news-data'
import { liveNews, type LiveArticle } from '@/lib/news-live'
import { cn } from '@/lib/utils'

const formats = [
  { id: 'infographic', name: 'إنفوجراف', desc: 'الأرقام المعقدة في لوحة واحدة واضحة.', icon: BarChart3 },
  { id: 'maps', name: 'خرائط', desc: 'الحدث في سياقه الجغرافي والمكاني.', icon: MapPin },
  { id: 'data', name: 'بيانات', desc: 'اتجاهات ومؤشرات تُقرأ عبر الزمن.', icon: LineChart },
  { id: 'photo', name: 'قصص مصورة', desc: 'سرد بصري يُروى فصلاً بعد فصل.', icon: Images },
] as const

type FormatId = (typeof formats)[number]['id']

function PanelFooter({ label, note }: { label: string; note?: string }) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4 text-xs text-white/50">
      <span>{note ?? 'بيانات توضيحية لأغراض العرض فقط — تُستبدل بالمحتوى الفعلي.'}</span>
      <Link href="/category/news" className="group flex items-center gap-2 font-bold text-white hover:text-signal">
        {label}
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
      </Link>
    </div>
  )
}

const DESKS = [
  { slug: 'news', name: 'الأخبار' },
  { slug: 'politics', name: 'السياسة' },
  { slug: 'economy', name: 'الاقتصاد' },
  { slug: 'society', name: 'المجتمع' },
  { slug: 'technology', name: 'التكنولوجيا' },
  { slug: 'culture', name: 'الثقافة' },
  { slug: 'sports', name: 'الرياضة' },
] as const

const AR_TO_LATIN: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
}

const toLatinDigits = (value: string) => value.replace(/[٠-٩]/g, (d) => AR_TO_LATIN[d] ?? d)

// الأسماء اللي بعد الرقم واللي بتخلي الرقم معنى واضح للقارئ
const COUNT_NOUNS = [
  'أشخاص',
  'شخصاً',
  'شخصا',
  'شخص',
  'قتلى',
  'قتيلاً',
  'قتيلا',
  'قتيل',
  'مصابين',
  'مصاباً',
  'مصابا',
  'مصاب',
  'جرحى',
  'جريحاً',
  'جريح',
  'أسرى',
  'أسيراً',
  'أسير',
  'شهداء',
  'شهيداً',
  'شهيد',
  'لاجئين',
  'لاجئاً',
  'لاجئ',
  'سريراً',
  'سرير',
  'سريرا',
  'مركزاً',
  'مركز',
  'محطات',
  'محطة',
  'مدارس',
  'مدرسة',
  'طالباً',
  'طالب',
  'طالبة',
  'فداناً',
  'فدان',
  'سيارات',
  'سيارة',
  'ليالٍ',
  'ليلة',
  'أيام',
  'يوماً',
  'يوما',
  'يوم',
  'ساعات',
  'ساعة',
  'دقائق',
  'دقيقة',
  'سنوات',
  'سنة',
  'أعوام',
  'عاماً',
  'عاما',
  'عام',
  'دول',
  'دولة',
  'مدن',
  'مدينة',
  'قرى',
  'قرية',
  'نقاط',
  'نقطة',
  'أهداف',
  'هدفاً',
  'هدف',
  'نواب',
  'نائباً',
  'نائب',
  'ملايين',
  'مليون',
  'مليارات',
  'مليار',
  'آلاف',
  'ألف',
]

const PERCENT_RE = /(\d+(?:[.,]\d+)?)\s*(?:%|٪|في المئة|بالمئة)/
const MONEY_RE = /(\d[\d,٬.]*)\s*(مليون|مليار|ألف|الف)?\s*(جنيه|دولار|يورو|ريال|درهم|دينار)/
const COUNT_RE = new RegExp(`(\\d[\\d,٬.]*)\\s*(${COUNT_NOUNS.join('|')})`)

const OUTLETS = ['BBC عربي', 'اليوم السابع', 'الأهرام', 'صدى البلد']
const OUTLET_DOMAINS = [
  { match: 'elbalad', name: 'صدى البلد' },
  { match: 'youm7', name: 'اليوم السابع' },
  { match: 'bbci', name: 'BBC عربي' },
  { match: 'ahram', name: 'الأهرام' },
]

type Figure = { value: string; unit: string }

type DayStory = {
  figure: Figure
  item: LiveArticle
  href: string
  desk: string
  outlet: string | null
}

function outletOf(item: LiveArticle): string | null {
  if (OUTLETS.includes(item.source)) return item.source
  const byDomain = OUTLET_DOMAINS.find((outlet) => item.image.includes(outlet.match))
  return byDomain ? byDomain.name : null
}

// الرقم لازم يكون من نص الخبر: نسبة، أو مبلغ، أو عدد بحاجة معدودة.
// أرقام الموديلات والتواريخ والسنين مش أرقام خبر، فبتتجاهل.
function figureFromTitle(title: string): Figure | null {
  const text = toLatinDigits(title).replace(/\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}/g, ' ')

  const percent = text.match(PERCENT_RE)
  if (percent) return { value: percent[1], unit: '٪' }

  const money = text.match(MONEY_RE)
  if (money) return { value: money[1], unit: [money[2], money[3]].filter(Boolean).join(' ') }

  const count = text.match(COUNT_RE)
  if (count && !/^(19|20)\d{2}$/.test(count[1])) {
    const start = count.index ?? 0
    const before = text.slice(Math.max(0, start - 1), start)
    const after = text.slice(start + count[0].length, start + count[0].length + 1)
    if (!/[A-Za-z]/.test(before) && !/[A-Za-z]/.test(after)) {
      return { value: count[1], unit: count[2] }
    }
  }

  return null
}

// أول خبر في ترتيب الموقع نفسه بيحمل رقماً صريحاً هو خبر العدد
function pickDayStory(): DayStory | null {
  for (const desk of DESKS) {
    const items = liveNews.headlines[desk.slug] ?? []
    for (let i = 0; i < items.length; i += 1) {
      const figure = figureFromTitle(items[i].title)
      if (!figure) continue
      return {
        figure,
        item: items[i],
        href: `/article/${desk.slug}-${i + 1}`,
        desk: desk.name,
        outlet: outletOf(items[i]),
      }
    }
  }
  return null
}

function dayTotals() {
  const items = DESKS.flatMap((desk) => liveNews.headlines[desk.slug] ?? [])
  const outlets = new Set(items.map(outletOf).filter((name): name is string => Boolean(name)))
  return { total: items.length, outlets: outlets.size }
}

function InfographicPanel() {
  const story = pickDayStory()
  const totals = dayTotals()

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="grid items-start gap-8 md:grid-cols-5">
        <div className="md:col-span-2">
          <span className="text-xs font-bold text-signal">إنفوجراف العدد</span>
          <h3 className="mt-2 font-display text-2xl font-bold leading-[1.5] md:text-3xl">خبر اليوم في رقم</h3>
          <div className="mt-8 border-s-4 border-signal ps-4">
            <span className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-7xl font-black leading-none">
                {toArabicDigits(story ? story.figure.value : totals.total)}
              </span>
              <span className="font-display text-2xl font-bold text-white/70 md:text-3xl">
                {story ? story.figure.unit : 'خبراً'}
              </span>
            </span>
            <span className="mt-3 block text-sm text-white/60">
              {story
                ? `رقم من خبر اليوم في قسم ${story.desk}`
                : `من ${toArabicDigits(totals.outlets)} مصادر في عدد اليوم`}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-5 md:col-span-3">
          {story ? (
            <>
              {story.item.image && (
                <Link href={story.href} className="group relative block aspect-[16/9] overflow-hidden bg-navy">
                  <Image
                    src={story.item.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
              )}
              <Link href={story.href} className="group">
                <p className="font-display text-lg font-bold leading-[1.7] text-white/90 transition-colors group-hover:text-signal md:text-xl">
                  {story.item.title}
                </p>
              </Link>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/55">
                <span className="bg-signal px-2 py-1 font-bold text-white">{story.desk}</span>
                {story.outlet && <span>{story.outlet}</span>}
                <span>{story.item.date}</span>
                <span>{story.item.time}</span>
              </div>
            </>
          ) : (
            <>
              <p className="font-display text-lg font-bold leading-[1.7] text-white/90">
                لم يحمل خبر اليوم رقماً صريحاً، فالعدد يحكي حجم تغطية اليوم نفسه.
              </p>
              <Link
                href="/category/news"
                className="group flex w-fit items-center gap-2 border-b border-white/25 pb-1 text-sm font-bold text-white transition-colors hover:border-signal hover:text-signal"
              >
                تصفح أخبار اليوم
                <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>
      </div>
      <PanelFooter label="تصفح كل الأخبار" note="رقم من نص الخبر نفسه، يُحسب تلقائياً مع تحديث الأخبار اليومي." />
    </div>
  )
}

const hotspots = [
  { x: 6, y: 4, label: 'النقطة أ' },
  { x: 14, y: 3, label: 'النقطة ب' },
  { x: 11, y: 8, label: 'النقطة ج' },
  { x: 19, y: 6, label: 'النقطة د' },
]

function MapPanel() {
  const cols = 26
  const rows = 12
  const dots: { x: number; y: number; on: boolean }[] = []
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const dx = (x - 12.5) / 12
      const dy = (y - 5.5) / 6
      const inside = dx * dx + dy * dy * 1.3 < 1 - ((x * 7 + y * 3) % 5) * 0.06
      dots.push({ x, y, on: inside })
    }
  }
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-signal">خريطة تفاعلية</span>
          <h3 className="mt-2 font-display text-2xl font-bold leading-[1.5] md:text-3xl">
            عنوان خريطة توضيحية لمواقع الحدث
          </h3>
        </div>
        <ul className="flex gap-4 text-xs text-white/60">
          <li className="flex items-center gap-2">
            <span className="size-2 bg-signal" aria-hidden="true" /> مواقع رئيسية
          </li>
          <li className="flex items-center gap-2">
            <span className="size-2 bg-white/50" aria-hidden="true" /> نطاق التغطية
          </li>
        </ul>
      </div>
      <div className="relative mt-8" dir="ltr">
        <svg viewBox={`0 0 ${cols * 10} ${rows * 10}`} className="w-full" role="img" aria-label="خريطة نقطية توضيحية">
          {dots.map((d) => (
            <circle
              key={`${d.x}-${d.y}`}
              cx={d.x * 10 + 5}
              cy={d.y * 10 + 5}
              r={d.on ? 2.4 : 1.1}
              className={d.on ? 'fill-white/45' : 'fill-white/10'}
            />
          ))}
        </svg>
        {hotspots.map((h) => (
          <div
            key={h.label}
            className="group absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${((h.x * 10 + 5) / (cols * 10)) * 100}%`, top: `${((h.y * 10 + 5) / (rows * 10)) * 100}%` }}
          >
            <span className="absolute inset-0 animate-ping bg-signal opacity-60" aria-hidden="true" />
            <button
              type="button"
              className="relative block size-3.5 bg-signal ring-2 ring-navy-deep focus:outline-none focus-visible:ring-white"
              aria-label={h.label}
            />
            <span
              dir="rtl"
              className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white px-2 py-1 text-xs font-bold text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
            >
              {h.label}
            </span>
          </div>
        ))}
      </div>
      <PanelFooter label="افتح الخريطة" />
    </div>
  )
}

const series = [32, 38, 35, 46, 44, 52, 49, 61, 58, 67, 72, 70]
const months = ['يناير', 'مارس', 'مايو', 'يوليو', 'سبتمبر', 'نوفمبر']

function DataPanel() {
  const w = 600
  const h = 220
  const max = 80
  const pts = series.map((v, i) => [(i / (series.length - 1)) * w, h - (v / max) * h] as const)
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ')
  const area = `0,${h} ${line} ${w},${h}`
  const stats = [
    { value: '+١٢٪', label: 'تغير سنوي افتراضي' },
    { value: '٣٫٤ م', label: 'حجم عينة توضيحي' },
    { value: '٢٧', label: 'مؤشراً قيد المتابعة' },
  ]
  return (
    <div>
      <span className="text-xs font-bold text-signal">لوحة بيانات</span>
      <h3 className="mt-2 font-display text-2xl font-bold leading-[1.5] md:text-3xl">
        عنوان قصة بيانات تتتبع مؤشراً على مدار العام
      </h3>
      <dl className="mt-6 grid grid-cols-3 gap-px bg-white/15">
        {stats.map((s) => (
          <div key={s.label} className="bg-navy-deep p-4">
            <dt className="text-xs text-white/55">{s.label}</dt>
            <dd className="mt-1 font-display text-2xl font-black md:text-3xl">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6" dir="ltr">
        <svg viewBox={`0 0 ${w} ${h + 24}`} className="w-full overflow-visible" role="img" aria-label="رسم بياني خطي توضيحي">
          <defs>
            <linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--signal)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--signal)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1="0" x2={w} y1={h * f} y2={h * f} className="stroke-white/10" strokeDasharray="4 6" />
          ))}
          <line x1="0" x2={w} y1={h} y2={h} className="stroke-white/30" />
          <polygon points={area} fill="url(#area-fill)" />
          <polyline points={line} fill="none" className="draw-line stroke-signal" strokeWidth="3" />
          <circle cx={pts[pts.length - 2][0]} cy={pts[pts.length - 2][1]} r="5" className="fill-white" />
          {months.map((m, i) => (
            <text
              key={m}
              x={(i / (months.length - 1)) * w}
              y={h + 20}
              textAnchor={i === 0 ? 'start' : i === months.length - 1 ? 'end' : 'middle'}
              className="fill-white/50 text-[11px]"
            >
              {m}
            </text>
          ))}
        </svg>
      </div>
      <PanelFooter label="تصفح البيانات" />
    </div>
  )
}

const chapters = [
  { img: '/images/society.png', title: 'الفصل الأول', caption: 'تعليق تجريبي يصف المشهد الأول.' },
  { img: '/images/culture.png', title: 'الفصل الثاني', caption: 'تعليق تجريبي يصف المشهد الثاني.' },
  { img: '/images/report.png', title: 'الفصل الثالث', caption: 'تعليق تجريبي يصف المشهد الثالث.' },
]

function PhotoPanel() {
  return (
    <div>
      <span className="text-xs font-bold text-signal">قصة مصورة</span>
      <h3 className="mt-2 font-display text-2xl font-bold leading-[1.5] md:text-3xl">
        عنوان قصة مصورة تُروى في ثلاثة فصول
      </h3>
      <div className="mt-6 grid grid-cols-6 grid-rows-2 gap-3">
        {chapters.map((c, i) => (
          <figure
            key={c.title}
            className={cn(
              'group relative overflow-hidden bg-navy',
              i === 0 ? 'col-span-6 row-span-2 aspect-[4/3] md:col-span-4' : 'col-span-3 aspect-[4/3] md:col-span-2 md:aspect-auto',
            )}
          >
            <Image
              src={c.img}
              alt=""
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep to-transparent p-4 pt-10">
              <span className="flex items-center gap-2 text-xs font-bold">
                <span className="bg-signal px-1.5 py-0.5">{pad(i + 1)}</span>
                {c.title}
              </span>
              {i === 0 && <span className="mt-1 block text-sm text-white/70">{c.caption}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      <PanelFooter label="ابدأ القصة" />
    </div>
  )
}

const panels: Record<FormatId, () => React.JSX.Element> = {
  infographic: InfographicPanel,
  maps: MapPanel,
  data: DataPanel,
  photo: PhotoPanel,
}

export function VisualJournalism() {
  const [active, setActive] = useState<FormatId>('infographic')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const Panel = panels[active]

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const keys = ['ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowRight']
    if (!keys.includes(e.key)) return
    e.preventDefault()
    const forward = e.key === 'ArrowDown' || e.key === 'ArrowLeft'
    const next = (index + (forward ? 1 : -1) + formats.length) % formats.length
    setActive(formats[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <section
      id="visual"
      aria-labelledby="visual-title"
      className="relative scroll-mt-28 overflow-hidden bg-navy-deep py-16 text-white md:py-24"
    >
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <span
        className="text-stroke pointer-events-none absolute -top-6 end-0 select-none font-display text-[9rem] font-black leading-none text-white/[0.07] md:text-[16rem]"
        aria-hidden="true"
      >
        مرئي
      </span>

      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading id="visual-title" tone="dark" kicker="الصحافة المرئية" title="القصة كما تُرى" />

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div
            role="tablist"
            aria-label="أشكال الصحافة المرئية"
            aria-orientation="vertical"
            className="-mx-4 flex overflow-x-auto px-4 lg:col-span-4 lg:mx-0 lg:flex-col lg:px-0"
          >
            {formats.map((f, i) => {
              const selected = f.id === active
              const Icon = f.icon
              return (
                <button
                  key={f.id}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  role="tab"
                  id={`tab-${f.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${f.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(f.id)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={cn(
                    'group relative flex min-w-44 shrink-0 flex-col items-start border-t border-white/15 py-5 text-start transition-colors lg:min-w-0 lg:ps-6',
                    selected ? 'text-white' : 'text-white/45 hover:text-white/80',
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0 start-0 h-1 w-full origin-right bg-signal transition-transform duration-500 lg:h-full lg:w-1 lg:origin-top',
                      selected ? 'scale-100' : 'scale-0',
                    )}
                    aria-hidden="true"
                  />
                  <span className="flex w-full items-center justify-between gap-4">
                    <span className="text-xs font-bold text-signal">{pad(i + 1)}</span>
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="mt-2 font-display text-2xl font-black md:text-3xl">{f.name}</span>
                  <span className="mt-1 hidden text-sm text-white/55 lg:block">{f.desc}</span>
                </button>
              )
            })}
          </div>

          <div
            role="tabpanel"
            id={`panel-${active}`}
            aria-labelledby={`tab-${active}`}
            key={active}
            className="border border-white/15 bg-white/[0.03] p-5 animate-in fade-in slide-in-from-bottom-2 duration-500 md:p-8 lg:col-span-8"
          >
            <Panel />
          </div>
        </div>
      </div>
    </section>
  )
}
