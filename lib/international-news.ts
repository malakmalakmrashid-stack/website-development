export const MAX_INTERNATIONAL_STORIES = 5
export const INTERNATIONAL_REVALIDATE_SECONDS = 900

const MAX_AGE_HOURS = 36
const MAX_STORIES_PER_SOURCE = 2

type SourceId = 'bbc' | 'aljazeera' | 'france24' | 'dw'

type Source = {
  id: SourceId
  name: string
  feedUrl: string
  homeUrl: string
  weight: number
}

const SOURCES: Source[] = [
  {
    id: 'bbc',
    name: 'بي بي سي عربي',
    feedUrl: 'https://feeds.bbci.co.uk/arabic/rss.xml',
    homeUrl: 'https://www.bbc.com/arabic',
    weight: 1.5,
  },
  {
    id: 'aljazeera',
    name: 'الجزيرة نت',
    feedUrl:
      'https://www.aljazeera.net/aljazeerarss/a7c186be-1baa-4bd4-9d80-a84db769f779/73d0e1b4-532f-45ef-b135-bfdff8b8cab9',
    homeUrl: 'https://www.aljazeera.net',
    weight: 1.2,
  },
  {
    id: 'france24',
    name: 'فرانس 24',
    feedUrl: 'https://www.france24.com/ar/rss',
    homeUrl: 'https://www.france24.com/ar/',
    weight: 1,
  },
  {
    id: 'dw',
    name: 'دويتشه فيله عربية',
    feedUrl: 'https://rss.dw.com/xml/rss-ar-all',
    homeUrl: 'https://www.dw.com/ar',
    weight: 1,
  },
]

export type InternationalStory = {
  id: string
  title: string
  summary: string
  url: string
  image: string | null
  publishedAt: string
  source: { id: SourceId; name: string; homeUrl: string }
  corroboratedBy: string[]
}

type FeedItem = Omit<InternationalStory, 'corroboratedBy'> & {
  category: string
  position: number
  feedLength: number
  tokens: Set<string>
}

const EGYPT_PATTERN = /مصر|المصري|المصرية|القاهرة|السيسي|الإسكندرية/
const NON_NEWS_PATTERN = /جولة الصحف|في الصحف|مقال رأي|^رأي|بودكاست|حلقة|برنامج|مسابقة|أبراج/
const NON_NEWS_CATEGORY_PATTERN = /رياضة|منوعات|فن|ثقافة|أسلوب حياة|سياحة/
const NON_ARTICLE_URL_PATTERN = /\/(video|programs|podcasts|liveblog|gallery)\//
const TRACKING_PARAMS = ['at_medium', 'at_campaign', 'traffic_source', 'utm_source', 'utm_medium', 'utm_campaign']
const MAJOR_EVENT_PATTERN =
  /عاجل|مقتل|قتلى|ضحايا|انفجار|زلزال|إعصار|فيضان|حرب|غارات?|هجوم|قصف|وقف إطلاق النار|انتخابات|قمة|الأمم المتحدة|مجلس الأمن|عقوبات|اتفاق|رئيس|حكومة/

const STOPWORDS = new Set([
  'في', 'من', 'على', 'إلى', 'الى', 'عن', 'مع', 'بعد', 'قبل', 'بين', 'حول', 'خلال', 'منذ',
  'التي', 'الذي', 'الذين', 'هذا', 'هذه', 'ذلك', 'تلك', 'كان', 'كانت', 'قد', 'لا', 'لم', 'لن',
  'ما', 'ماذا', 'هل', 'كيف', 'أن', 'إن', 'أو', 'ثم', 'كل', 'بعض', 'عند', 'غير', 'رغم', 'وسط',
])

function decodeEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
}

function cleanText(value: string): string {
  return decodeEntities(value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1'))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function readTag(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'))
  return match ? cleanText(match[1]) : ''
}

function readImage(xml: string, sourceId: SourceId): string | null {
  const match =
    xml.match(/<media:thumbnail[^>]*url="([^"]+)"/i) ??
    xml.match(/<media:content[^>]*url="([^"]+)"/i) ??
    xml.match(/<enclosure[^>]*url="([^"]+)"[^>]*type="image/i)
  if (!match) return null
  const url = decodeEntities(match[1]).replace(/^http:/, 'https:')
  return sourceId === 'bbc' ? url.replace('/ace/ws/240/', '/ace/ws/800/') : url
}

function cleanUrl(url: string): string {
  try {
    const parsed = new URL(url)
    for (const param of TRACKING_PARAMS) parsed.searchParams.delete(param)
    return parsed.toString()
  } catch {
    return url
  }
}

function tokenize(title: string): Set<string> {
  return new Set(
    title
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .map((word) => word.replace(/^(و|ف|ب|ل)?ال/, '').replace(/[ةه]$/, ''))
      .filter((word) => word.length >= 3 && !STOPWORDS.has(word)),
  )
}

function isSameStory(a: Set<string>, b: Set<string>): boolean {
  let shared = 0
  for (const token of a) if (b.has(token)) shared++
  return shared >= 3 && shared / Math.min(a.size, b.size) >= 0.4
}

function parseFeed(xml: string, source: Source): FeedItem[] {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? []
  return blocks
    .map((block, position) => {
      const title = readTag(block, 'title')
      const url = readTag(block, 'link')
      const published = new Date(readTag(block, 'pubDate'))
      if (!title || !url || Number.isNaN(published.getTime())) return null
      return {
        id: `${source.id}:${readTag(block, 'guid') || url}`,
        title,
        summary: readTag(block, 'description'),
        url: cleanUrl(url),
        image: readImage(block, source.id),
        publishedAt: published.toISOString(),
        source: { id: source.id, name: source.name, homeUrl: source.homeUrl },
        category: readTag(block, 'category'),
        position,
        feedLength: blocks.length,
        tokens: tokenize(title),
      }
    })
    .filter((item): item is FeedItem => item !== null)
}

async function fetchSource(source: Source): Promise<FeedItem[]> {
  try {
    const response = await fetch(source.feedUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NewsAggregator/1.0)' },
      next: { revalidate: INTERNATIONAL_REVALIDATE_SECONDS, tags: ['international-news'] },
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return []
    return parseFeed(await response.text(), source)
  } catch {
    return []
  }
}

function scoreItem(item: FeedItem, weight: number, now: number): number {
  const ageHours = (now - new Date(item.publishedAt).getTime()) / 3_600_000
  const editorialPriority = 1 - item.position / Math.max(item.feedLength, 1)
  const recency = Math.exp(-ageHours / 12)
  const major = MAJOR_EVENT_PATTERN.test(item.title) ? 1 : 0
  const analysisPenalty = /[؟?]\s*$/.test(item.title) ? 1.5 : 0
  return weight * (2 * editorialPriority + 2 * recency + major - analysisPenalty)
}

export async function getInternationalNews(): Promise<InternationalStory[]> {
  const now = Date.now()
  const results = await Promise.all(SOURCES.map(fetchSource))
  const weights = new Map(SOURCES.map((s) => [s.id, s.weight]))

  const candidates = results.flat().filter((item) => {
    const ageHours = (now - new Date(item.publishedAt).getTime()) / 3_600_000
    return (
      ageHours >= -1 &&
      ageHours <= MAX_AGE_HOURS &&
      !EGYPT_PATTERN.test(item.title) &&
      !NON_NEWS_PATTERN.test(item.title) &&
      !NON_NEWS_CATEGORY_PATTERN.test(item.category) &&
      !NON_ARTICLE_URL_PATTERN.test(item.url) &&
      item.tokens.size > 0
    )
  })

  const clusters: { items: FeedItem[]; score: number }[] = []
  for (const item of candidates) {
    const score = scoreItem(item, weights.get(item.source.id) ?? 1, now)
    const cluster = clusters.find((c) => c.items.some((other) => isSameStory(other.tokens, item.tokens)))
    if (cluster) {
      cluster.items.push(item)
      cluster.score = Math.max(cluster.score, score)
    } else {
      clusters.push({ items: [item], score })
    }
  }

  const ranked = clusters
    .map((cluster) => {
      const sourceIds = new Set(cluster.items.map((i) => i.source.id))
      const lead = cluster.items.find((i) => i.source.id === 'bbc') ?? cluster.items[0]
      return { items: cluster.items, lead, score: cluster.score + (sourceIds.size - 1) * 3 }
    })
    .sort((a, b) => b.score - a.score)

  const selected: typeof ranked = []
  const leadCounts = new Map<SourceId, number>()
  for (const cluster of ranked) {
    if (selected.length === MAX_INTERNATIONAL_STORIES) break
    const count = leadCounts.get(cluster.lead.source.id) ?? 0
    if (count >= MAX_STORIES_PER_SOURCE) continue
    leadCounts.set(cluster.lead.source.id, count + 1)
    selected.push(cluster)
  }
  for (const cluster of ranked) {
    if (selected.length === MAX_INTERNATIONAL_STORIES) break
    if (!selected.includes(cluster)) selected.push(cluster)
  }
  selected.sort((a, b) => b.score - a.score)

  const stories = selected
    .map(({ items, lead }) => {
      const corroboratedBy = [
        ...new Set(items.filter((i) => i.source.id !== lead.source.id).map((i) => i.source.name)),
      ]
      const image = lead.image ?? items.find((i) => i.image)?.image ?? null
      const { category, position, feedLength, tokens, ...story } = lead
      return { ...story, image, corroboratedBy }
    })

  return Promise.all(
    stories.map(async (story) => (story.image ? story : { ...story, image: await fetchOgImage(story.url) })),
  )
}

async function fetchOgImage(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NewsAggregator/1.0)' },
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) return null
    const html = await response.text()
    const match =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ??
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)
    return match ? decodeEntities(match[1]).replace(/^http:/, 'https:') : null
  } catch {
    return null
  }
}
