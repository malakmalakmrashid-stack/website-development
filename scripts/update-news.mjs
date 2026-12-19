#!/usr/bin/env node
/**
 * نبض الحدث — daily news refresh
 *
 * Pulls the latest Arabic headlines from BBC Arabic, اليوم السابع, الأهرام and
 * صدى البلد, keeps only the important ones, and writes:
 *   - lib/news-live.ts        (content the site renders)
 *   - public/news/latest.json (machine-readable summary of what landed)
 *
 * If the feeds fail, nothing is written and the script exits non-zero, so the
 * site keeps the content it already has.
 */

import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36'

const GN = (query) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=ar&gl=EG&ceid=EG:ar`

const OUTLETS = 'site:youm7.com OR site:elbalad.news OR site:ahram.org.eg OR site:bbc.com'

// One feed per outlet. ahram.org.eg answers 403 to feed readers from data
// centres, so الأهرام and the section feeds are read through Google News with
// the outlet restricted by `site:`.
const FEEDS = [
  {
    key: 'bbc',
    name: 'BBC عربي',
    url: 'https://feeds.bbci.co.uk/arabic/rss.xml',
  },
  {
    key: 'youm7',
    name: 'اليوم السابع',
    url: 'https://www.youm7.com/rss/SectionRss?SectionID=65',
  },
  {
    key: 'youm7',
    name: 'اليوم السابع',
    url: 'https://www.youm7.com/rss/SectionRss?SectionID=12',
  },
  {
    key: 'ahram',
    name: 'الأهرام',
    url: GN('site:ahram.org.eg when:3d'),
    google: true,
  },
  {
    key: 'balad',
    name: 'صدى البلد',
    url: 'https://www.elbalad.news/rss.aspx',
  },
  // Section feeds so رياضة / ثقافة / تكنولوجيا are filled from the same four
  // outlets rather than from whatever the general feeds happened to carry.
  {
    key: 'sports',
    name: 'رياضة',
    url: GN(`(${OUTLETS}) رياضة مباراة دوري منتخب when:2d`),
    google: true,
    hint: 'sports',
  },
  {
    key: 'culture',
    name: 'ثقافة',
    url: GN(`(${OUTLETS}) ثقافة فن معرض فيلم مسرح كتاب مهرجان when:3d`),
    google: true,
    hint: 'culture',
  },
  {
    key: 'technology',
    name: 'تكنولوجيا',
    url: GN(`(${OUTLETS}) تكنولوجيا ذكاء اصطناعي تطبيقات إنترنت when:3d`),
    google: true,
    hint: 'technology',
  },
]

const CATEGORIES = ['news', 'politics', 'economy', 'society', 'technology', 'culture', 'sports']
const PER_CATEGORY = 5
const PER_SOURCE_PER_CATEGORY = 3

const KEYWORDS = {
  politics: [
    'سياس', 'حكوم', 'وزير', 'وزار', 'رئيس الوزراء', 'برلمان', 'انتخاب', 'سفير',
    'خارجي', 'مفاوض', 'إسرائيل', 'اسرائيل', 'غزة', 'فلسطين', 'حرب', 'دبلوماس',
    'جامعة الدول', 'مجلس الأمن', 'معاهدة', 'وفد', 'مجلس النواب', 'السيسي', 'الحوثي',
    'ترامب', 'بوتين', 'الأمم المتحدة', 'الامم المتحده', 'البيت الأبيض', 'الكونجرس',
  ],
  economy: [
    'اقتصاد', 'سعر', 'أسعار', 'اسعار', 'دولار', 'جنيه', 'بورص', 'تضخم', 'استثمار',
    'بنك', 'نفط', 'بترول', 'تجار', 'صادرات', 'واردات', 'قرض', 'ميزاني', 'تمويل',
    'شركات', 'مصرف', 'ذهب', 'عقار', 'الدواجن', 'الأسواق', 'الاسواق', 'التموين',
  ],
  society: [
    'صحة', 'صحى', 'تعليم', 'مدرس', 'جامع', 'مستشفى', 'طبيب', 'أسرة', 'اسرة',
    'مجتمع', 'مواطن', 'طقس', 'حادث', 'مرور', 'إسكان', 'اسكان', 'أطفال', 'اطفال',
    'معاش', 'تأمين', 'هجرة', 'لاجئ', 'إسعاف', 'الدفاع المدني', 'الإسكان', 'التضامن',
  ],
  technology: [
    'تكنولوج', 'ذكاء اصطناع', 'تطبيق', 'إنترنت', 'انترنت', 'هاتف', 'سيبران',
    'فضاء', 'روبوت', 'رقمي', 'إلكترون', 'الكترون', 'بيانات', 'شبكات', 'منصات',
    'حاسوب', 'كمبيوتر', 'ابتكار', 'جوجل', 'مايكروسوفت', 'أبل', 'ميتا', 'إنفيديا',
    'انفيديا', 'شريحة', 'هكر', 'اختراق',
  ],
  culture: [
    'ثقاف', 'فن', 'معرض', 'فيلم', 'سينما', 'مسرح', 'كتاب', 'مهرجان', 'موسيق',
    'متحف', 'أدب', 'ادب', 'شاعر', 'روائي', 'تراث', 'حضار', 'مسلسل', 'دراما',
    'جائزة', 'أوبرا', 'نحت', 'لوحة', 'مخرج', 'ممثل', 'فنان',
  ],
  sports: [
    'رياض', 'مبارا', 'منتخب', 'الأهلي', 'الاهلي', 'الزمالك', 'دوري', 'كأس',
    'لاعب', 'كرة القدم', 'أولمبياد', 'اولمبياد', 'بطول', 'ملعب', 'ميدالية',
    'بيراميدز', 'المصري', 'اتحاد الكرة', 'هدف', 'الاسكواش', 'صلاح',
  ],
}

const STOPWORDS = new Set([
  'في', 'من', 'على', 'عن', 'إلى', 'الى', 'مع', 'أن', 'ان', 'إن', 'او', 'أو',
  'و', 'ب', 'ل', 'ما', 'لا', 'هذا', 'هذه', 'ذلك', 'التي', 'الذي', 'بعد', 'قبل',
  'بين', 'حتى', 'كل', 'كما', 'هو', 'هي', 'قال', 'قالت', 'أكد', 'اكد', 'شهد',
  'خلال', 'ضد', 'دون', 'نحو', 'لدى', 'عبر', 'اليوم', 'أمس', 'امس', 'غدا',
  'جديد', 'جديدة', 'أول', 'اول', 'ضمن', 'حول', 'بشأن', 'بشان', 'منذ', 'أمام',
  'امام', 'بعد', 'صور', 'فيديو',
])

const MONTHS = {
  يناير: 1, فبراير: 2, مارس: 3, أبريل: 4, ابريل: 4, مايو: 5, يونيو: 6,
  يوليو: 7, أغسطس: 8, اغسطس: 8, سبتمبر: 9, أكتوبر: 10, اكتوبر: 10,
  نوفمبر: 11, ديسمبر: 12,
}

const MONTH_NAMES = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
]

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
const toArabicDigits = (v) => String(v).replace(/\d/g, (d) => AR_DIGITS[Number(d)])

const LOW_VALUE =
  /يتفقد|موعد مباراة|القنوات الناقلة|التشكيل|تشكيل مجلس إدارة|يناقش|أسعار|سعر .{0,25}اليوم|مواعيد|موعد مباريات|الحلقة|بالصور|بالفيديو|صور\b|فيديو\b|كواليس|أبراج|حظك|وصفة|مطبخ|ديكور|أزياء/i

const HARD_NEWS =
  /عاجل|قرار|اتفاق|انفجار|مقتل|وفاة|استقالة|إطلاق|توقيع|افتتاح|إعلان|تحذير|أزمة|ارتفاع|انخفاض|هجوم|غارة|قصف|اعتقال|إخلاء|إصابة|زلزال|فيضان/i

const JUNK =
  /نتائج البحث|أهرام ستايل|اهرم ستايل|Ahram Style|بوابة المرأة|توقعات الأبراج|حظك اليوم|^فيديو|^صور|^بث مباشر|خبيرة تكنولوجيا$|^خبير تكنولوجيا$|مواعيد مباريات اليوم|أسعار العملات اليوم/i

function decodeEntities(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&amp;/g, '&')
}

const stripHtml = (s) =>
  decodeEntities(s)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

function pick(block, tag) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'))
  return m ? m[1] : ''
}

function parseDate(raw) {
  const s = stripHtml(raw)
  if (!s) return null
  const gmt = Date.parse(s)
  if (!Number.isNaN(gmt)) return new Date(gmt)
  // اليوم السابع: "السبت، 19 ديسمبر 2026 01:59 م"
  const m = s.match(/(\d{1,2})\s+([\u0600-\u06FF]+)\s+(\d{4})\s+(\d{1,2}):(\d{2})\s*(ص|م)?/)
  if (m) {
    const day = Number(m[1])
    const month = MONTHS[m[2]]
    const year = Number(m[3])
    let hour = Number(m[4])
    const minute = Number(m[5])
    if (m[6] === 'م' && hour < 12) hour += 12
    if (m[6] === 'ص' && hour === 12) hour = 0
    if (month) return new Date(Date.UTC(year, month - 1, day, hour - 2, minute))
  }
  return null
}

const OUTLET_SUFFIX =
  /\s*[-–|]\s*(صدى البلد|اليوم السابع|بوابة الأهرام|الأهرام اليومي|الأهرام|Ahram Online|BBC Arabic|BBC عربي|Youm7)\s*$/i

async function fetchFeed(feed) {
  const res = await fetch(feed.url, {
    headers: {
      'user-agent': UA,
      accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      'accept-language': 'ar,en;q=0.8',
    },
    signal: AbortSignal.timeout(25000),
  })
  if (!res.ok) throw new Error(`${feed.key}: HTTP ${res.status}`)
  const xml = await res.text()
  const blocks = xml.match(/<item[\s\S]*?<\/item>/gi) || []
  const items = []
  for (const block of blocks) {
    const title = stripHtml(pick(block, 'title'))
      .replace(OUTLET_SUFFIX, '')
      .trim()
    if (!title || title.length < 15 || JUNK.test(title)) continue
    const description = feed.google ? '' : stripHtml(pick(block, 'description'))
    items.push({
      source: feed.key,
      sourceName: feed.name,
      title,
      excerpt: description.length > 60 ? description.slice(0, 220) : '',
      published: parseDate(pick(block, 'pubDate')),
      position: items.length,
      hint: feed.hint ?? null,
      image: feedImage(block),
    })
  }
  if (!items.length) throw new Error(`${feed.key}: no items`)
  return items
}

// صور الخبر من الفيد نفسه (enclosure / media:content / media:thumbnail)،
// وإحنا بنكبّر صورة BBC لأن الفيد بيبعتها ٢٤٠ بكسل بس.
function feedImage(block) {
  const candidates = []
  const enclosure = block.match(/<enclosure[^>]*url="([^"]+)"/i)
  if (enclosure) candidates.push(enclosure[1])
  const media = block.match(/<media:(?:content|thumbnail)[^>]*url="([^"]+)"/i)
  if (media) candidates.push(media[1])
  for (const raw of candidates) {
    const url = decodeEntities(raw).trim()
    if (!/^https?:\/\//i.test(url)) continue
    if (/ichef\.bbci\.co\.uk/.test(url)) return url.replace(/\/ws\/\d+\//, '/ws/800/')
    return url
  }
  return ''
}

// صورة الخبر لازم تكون شغالة وقت النشر، وإلا بنرجع لصورة القسم بدل إطار مكسور.
async function verifyImages(items) {
  const checked = await Promise.all(
    items.map(async (item) => {
      if (!item.image) return item
      try {
        const res = await fetch(item.image, {
          method: 'HEAD',
          headers: { 'user-agent': UA, accept: 'image/*' },
          signal: AbortSignal.timeout(8000),
        })
        const type = res.headers.get('content-type') ?? ''
        if (!res.ok || !type.startsWith('image/')) return { ...item, image: '' }
        return item
      } catch {
        return { ...item, image: '' }
      }
    }),
  )
  return checked
}

const normalise = (text) =>
  text
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\u0600-\u06FF\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const tokens = (title) =>
  new Set(normalise(title).split(' ').filter((w) => w.length > 2 && !STOPWORDS.has(w)))

function jaccard(a, b) {
  let shared = 0
  for (const t of a) if (b.has(t)) shared += 1
  return shared / (a.size + b.size - shared || 1)
}

function classify(title, hint) {
  const text = normalise(title)
  let best = hint ?? 'news'
  let bestHits = 0
  for (const [slug, words] of Object.entries(KEYWORDS)) {
    let hits = 0
    for (const w of words) if (text.includes(normalise(w))) hits += 1
    if (hits > bestHits) {
      bestHits = hits
      best = slug
    }
  }
  return best
}

function arabicDate(date) {
  if (!date) return ''
  return `${toArabicDigits(date.getUTCDate())} ${MONTH_NAMES[date.getUTCMonth()]} ${toArabicDigits(
    date.getUTCFullYear(),
  )}`
}

function arabicTime(date, now) {
  if (!date) return 'اليوم'
  const minutes = Math.max(1, Math.round((now - date) / 60000))
  if (minutes < 60) return `منذ ${toArabicDigits(minutes)} دقيقة`
  const hours = Math.round(minutes / 60)
  if (hours < 24) {
    if (hours === 1) return 'منذ ساعة'
    if (hours === 2) return 'منذ ساعتين'
    return `منذ ${toArabicDigits(hours)} ساعات`
  }
  const days = Math.round(hours / 24)
  if (days === 1) return 'أمس'
  if (days === 2) return 'منذ يومين'
  return `منذ ${toArabicDigits(days)} أيام`
}

const buildExcerpt = (item) =>
  item.excerpt || `أبرز ما جاء في هذا الخبر عن ${item.sourceName} وتفاصيله الكاملة.`

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Google News rate-limits bursts (HTTP 429), so feeds are fetched one at a
// time with a pause, and a throttled feed is retried with backoff.
async function fetchFeedWithRetry(feed) {
  let lastError
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await fetchFeed(feed)
    } catch (error) {
      lastError = error
      const message = String(error?.message ?? '')
      if (!/HTTP (429|5\d\d)/.test(message)) break
      await sleep(5000 * (attempt + 1))
    }
  }
  throw lastError
}

async function main() {
  const now = new Date()
  const failed = []
  const pool = []
  const okKeys = new Set()

  for (const feed of FEEDS) {
    try {
      const items = await fetchFeedWithRetry(feed)
      pool.push(...items.slice(0, 20))
      okKeys.add(feed.key)
    } catch (error) {
      failed.push(`${feed.key}: ${error?.message ?? error}`)
    }
    await sleep(1500)
  }

  const outletKeys = new Set(['bbc', 'youm7', 'ahram', 'balad'])
  const okOutlets = [...okKeys].filter((k) => outletKeys.has(k))
  if (okOutlets.length < 2 || pool.length < 12) {
    throw new Error(`not enough sources succeeded (${okOutlets.join(', ') || 'none'})`)
  }

  // Drop anything stale, then score: how many outlets carry the story, how
  // recent it is, and how high the outlet placed it in its own feed.
  const fresh = pool.filter((item) => !item.published || (now - item.published) / 86400000 < 4)

  const scored = fresh.map((item) => {
    const mine = tokens(item.title)
    let coverage = 1
    for (const other of fresh) {
      if (other.source === item.source) continue
      if (jaccard(mine, tokens(other.title)) >= 0.34) coverage += 1
    }
    const ageHours = item.published ? (now - item.published) / 3600000 : 12
    const recency = Math.max(0, 48 - Math.min(ageHours, 48)) / 48
    const feedRank = (10 - item.position) / 10
    return {
      ...item,
      category: classify(item.title, item.hint),
      low: LOW_VALUE.test(item.title),
      hard: HARD_NEWS.test(item.title),
      score:
        coverage * 4 +
        recency * 3 +
        feedRank +
        (HARD_NEWS.test(item.title) ? 2 : 0) -
        (LOW_VALUE.test(item.title) ? 3.5 : 0) +
        (item.image ? 0.8 : 0),
    }
  })

  scored.sort((a, b) => b.score - a.score)

  const chosen = []
  const seen = new Set()
  const perCategory = new Map(CATEGORIES.map((c) => [c, []]))
  const perSourceInCategory = new Map()

  for (const item of scored) {
    const bucket = perCategory.get(item.category)
    if (!bucket || bucket.length >= PER_CATEGORY) continue
    if (seen.has(item.title)) continue
    const key = `${item.category}:${item.source}`
    const used = perSourceInCategory.get(key) ?? 0
    if (used >= PER_SOURCE_PER_CATEGORY) continue
    perSourceInCategory.set(key, used + 1)
    seen.add(item.title)
    bucket.push(item)
    chosen.push(item)
  }

  const verified = await verifyImages(chosen)
  const byTitle = new Map(verified.map((item) => [item.title, item]))
  for (const category of CATEGORIES) {
    perCategory.set(
      category,
      perCategory.get(category).map((item) => byTitle.get(item.title) ?? item),
    )
  }

  const headlines = {}
  for (const category of CATEGORIES) {
    headlines[category] = perCategory.get(category).map((item) => ({
      title: item.title,
      excerpt: buildExcerpt(item),
      date: arabicDate(item.published) || arabicDate(now),
      time: arabicTime(item.published, now),
      source: item.sourceName,
      image: item.image || '',
    }))
  }

  const breakingPool = chosen.filter(
    (item) => !item.low && ['news', 'politics', 'economy', 'society'].includes(item.category),
  )
  const breaking = (breakingPool.length >= 3 ? breakingPool : chosen)
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => item.title)

  const generatedAt = now.toISOString()
  const outletStatus = [
    { key: 'bbc', name: 'BBC عربي' },
    { key: 'youm7', name: 'اليوم السابع' },
    { key: 'ahram', name: 'الأهرام' },
    { key: 'balad', name: 'صدى البلد' },
  ].map((o) => ({ ...o, status: okKeys.has(o.key) ? 'ok' : 'failed' }))

  const summary = {
    generatedAt,
    sources: outletStatus,
    counts: Object.fromEntries(CATEGORIES.map((c) => [c, headlines[c].length])),
    total: chosen.length,
    breaking,
    headlines,
  }

  const ts = `// AUTO-GENERATED by scripts/update-news.mjs — do not edit by hand.
// Last update: ${generatedAt}

export type LiveArticle = {
  title: string
  excerpt: string
  date: string
  time: string
  source: string
  image: string
}

export type LiveNews = {
  generatedAt: string
  headlines: Record<string, LiveArticle[]>
  breaking: string[]
}

export const liveNews: LiveNews = ${JSON.stringify({ generatedAt, headlines, breaking }, null, 2)}
`

  mkdirSync(resolve(ROOT, 'public/news'), { recursive: true })
  writeFileSync(resolve(ROOT, 'lib/news-live.ts'), ts, 'utf8')
  writeFileSync(
    resolve(ROOT, 'public/news/latest.json'),
    `${JSON.stringify(summary, null, 2)}\n`,
    'utf8',
  )

  console.log(`updated ${chosen.length} headlines — ${outletStatus.map((o) => `${o.name} ${o.status === 'ok' ? '✓' : '✗'}`).join(' · ')}`)
  console.log(`per section: ${CATEGORIES.map((c) => `${c} ${headlines[c].length}`).join(', ')}`)
  if (failed.length) console.log(`failed feeds: ${failed.join('; ')}`)
}

main().catch((error) => {
  console.error(`update-news failed, leaving existing content untouched: ${error.message}`)
  process.exit(1)
})
