import { liveNews } from './news-live'
import { breakingLive } from './breaking-live'

export type CategorySlug =
  | 'news'
  | 'politics'
  | 'economy'
  | 'society'
  | 'technology'
  | 'culture'
  | 'sports'

export type Category = {
  slug: CategorySlug
  name: string
  description: string
  image: string
}

export type ArticleFormat = 'خبر' | 'تقرير' | 'تحليل' | 'ملف خاص'

export type Article = {
  slug: string
  title: string
  subtitle: string
  excerpt: string
  category: CategorySlug
  image: string
  date: string
  time: string
  readTime: number
  author: string
  authorRole: string
  format: ArticleFormat
}

export const categories: Category[] = [
  {
    slug: 'news',
    name: 'أخبار',
    description: 'متابعة لحظية لأبرز الأحداث المحلية والإقليمية والدولية على مدار الساعة.',
    image: '/images/hero.png',
  },
  {
    slug: 'politics',
    name: 'سياسة',
    description: 'قراءة في المشهد السياسي وتحولاته، من الداخل إلى العواصم الكبرى.',
    image: '/images/politics.png',
  },
  {
    slug: 'economy',
    name: 'اقتصاد',
    description: 'الأسواق والأرقام والمؤشرات، وما تعنيه لحياة الناس اليومية.',
    image: '/images/economy.png',
  },
  {
    slug: 'society',
    name: 'مجتمع',
    description: 'قصص الناس والمدن، والتعليم والصحة والتحولات الاجتماعية.',
    image: '/images/society.png',
  },
  {
    slug: 'technology',
    name: 'تكنولوجيا',
    description: 'الذكاء الاصطناعي والابتكار والعالم الرقمي الذي يعيد تشكيل المستقبل.',
    image: '/images/tech.png',
  },
  {
    slug: 'culture',
    name: 'ثقافة',
    description: 'الأدب والفنون والسينما والتراث، ونبض المشهد الإبداعي العربي.',
    image: '/images/culture.png',
  },
  {
    slug: 'sports',
    name: 'رياضة',
    description: 'المباريات والبطولات والتحليلات، من الملاعب المحلية إلى المنافسات العالمية.',
    image: '/images/sports.png',
  },
]

const imagePool = [
  '/images/hero.png',
  '/images/politics.png',
  '/images/economy.png',
  '/images/society.png',
  '/images/tech.png',
  '/images/culture.png',
  '/images/sports.png',
  '/images/report.png',
]

const headlines: Record<CategorySlug, string[]> = {
  news: [
    'عنوان القصة الرئيسية لليوم يُكتب هنا بصياغة واضحة ولافتة',
    'مساحة مخصصة لعنوان خبر محلي يلخص الحدث في سطر واحد',
    'عنوان خبر عاجل قصير يتبعه تحديث مستمر من غرفة الأخبار',
    'نص تجريبي لعنوان خبر ميداني يُستبدل بالمحتوى الفعلي',
    'عنوان متابعة إخبارية لتطورات حدث جارٍ على مدار اليوم',
  ],
  politics: [
    'عنوان سياسي رئيسي يضع القارئ في قلب المشهد',
    'مساحة لعنوان عن جلسة برلمانية ومخرجاتها المرتقبة',
    'عنوان تجريبي لقراءة في مسار حوار إقليمي',
    'نص بديل لعنوان عن تحولات الخريطة السياسية',
    'عنوان قصير لتصريح رسمي يُستبدل لاحقاً',
  ],
  economy: [
    'عنوان اقتصادي بارز حول حركة الأسواق والأسعار',
    'مساحة لعنوان عن مؤشرات النمو في الربع الأخير',
    'عنوان تجريبي لقصة عن ريادة الأعمال والشركات الناشئة',
    'نص بديل لعنوان عن التجارة وسلاسل الإمداد',
    'عنوان قصير حول الطاقة والاستثمار يُستبدل لاحقاً',
  ],
  society: [
    'عنوان قصة إنسانية من قلب المدينة يُكتب هنا',
    'مساحة لعنوان عن التعليم وتحديات الجيل الجديد',
    'عنوان تجريبي لقصة عن الصحة العامة وجودة الحياة',
    'نص بديل لعنوان عن الأسرة والتحولات الاجتماعية',
    'عنوان قصير لمبادرة مجتمعية يُستبدل لاحقاً',
  ],
  technology: [
    'عنوان تقني رئيسي عن الذكاء الاصطناعي ومستقبل العمل',
    'مساحة لعنوان عن الأمن الرقمي وحماية البيانات',
    'عنوان تجريبي لمراجعة جهاز أو تطبيق جديد',
    'نص بديل لعنوان عن البنية الرقمية في المنطقة',
    'عنوان قصير حول الفضاء والابتكار يُستبدل لاحقاً',
  ],
  culture: [
    'عنوان ثقافي بارز عن معرض أو حدث فني',
    'مساحة لعنوان عن إصدار أدبي جديد وقراءة فيه',
    'عنوان تجريبي لقصة عن التراث والذاكرة المعمارية',
    'نص بديل لعنوان عن السينما والإنتاج العربي',
    'عنوان قصير عن الموسيقى والمسرح يُستبدل لاحقاً',
  ],
  sports: [
    'عنوان رياضي رئيسي عن مباراة الأسبوع ونتيجتها',
    'مساحة لعنوان عن انتقالات اللاعبين وسوق الأندية',
    'عنوان تجريبي لتحليل تكتيكي لأداء فريق',
    'نص بديل لعنوان عن بطولة قارية مرتقبة',
    'عنوان قصير عن الرياضات الفردية يُستبدل لاحقاً',
  ],
}

const excerpts = [
  'نص تمهيدي قصير يوضح زاوية القصة وأهم ما فيها، ويُستبدل بالملخص الفعلي عند النشر.',
  'فقرة افتتاحية تجريبية تضع القارئ في سياق الحدث وتمهد لتفاصيله الكاملة داخل المقال.',
  'ملخص بديل من سطرين يعرض الفكرة الأساسية للخبر بلغة واضحة ومباشرة.',
]

const dates = [
  '٣٠ نوفمبر ٢٠٢٦',
  '٢٩ نوفمبر ٢٠٢٦',
  '٢٨ نوفمبر ٢٠٢٦',
  '٢٧ نوفمبر ٢٠٢٦',
  '٢٦ نوفمبر ٢٠٢٦',
]

const times = ['منذ ١٥ دقيقة', 'منذ ساعة', 'منذ ٣ ساعات', 'منذ ٥ ساعات', 'أمس']

const authors = [
  { name: 'اسم الكاتب', role: 'محرر القسم' },
  { name: 'اسم المراسل', role: 'مراسل ميداني' },
  { name: 'فريق التحرير', role: 'غرفة الأخبار' },
]

// العناوين الحقيقية يكتبها scripts/update-news.mjs كل يوم في lib/news-live.ts،
// والعناوين التجريبية تحت تفضل بديل لأي قسم ما وصلتهوش أخبار في اليوم ده.
const liveFor = (slug: CategorySlug) => liveNews.headlines[slug] ?? []

export const articles: Article[] = categories.flatMap((category, catIndex) => {
  const live = liveFor(category.slug)
  const titles = live.length ? live.map((item) => item.title) : headlines[category.slug]
  return titles.map((title, i) => {
    const author = authors[(catIndex + i) % authors.length]
    const item = live[i]
    return {
      slug: `${category.slug}-${i + 1}`,
      title,
      subtitle: item?.source
        ? `تغطية ${item.source} لأبرز تفاصيل الخبر.`
        : 'عنوان فرعي تجريبي يضيف سياقاً للقصة ويشرح أهميتها للقارئ في جملة واحدة واضحة.',
      excerpt: item?.excerpt || excerpts[(catIndex + i) % excerpts.length],
      category: category.slug,
      image:
        item?.image ||
        (i === 0 ? category.image : imagePool[(catIndex + i * 3) % imagePool.length]),
      date: item?.date || dates[i % dates.length],
      time: item?.time || times[(catIndex + i) % times.length],
      readTime: 3 + ((catIndex + i * 2) % 6),
      author: author.name,
      authorRole: author.role,
      format: 'خبر' as const,
    }
  })
})

export const reports: Article[] = [
  {
    slug: 'special-file-1',
    title: 'ملف خاص: عنوان سلسلة صحفية معمقة تمتد عبر عدة أجزاء',
    subtitle: 'عنوان فرعي للملف يشرح محاوره الرئيسية والأسئلة التي يحاول الإجابة عنها.',
    excerpt:
      'مقدمة تجريبية لملف صحفي متكامل يجمع التقارير الميدانية والبيانات والشهادات المصورة في سرد واحد متصل.',
    category: 'society',
    image: '/images/report.png',
    date: '٢٩ نوفمبر ٢٠٢٦',
    time: 'أمس',
    readTime: 18,
    author: 'فريق التحرير',
    authorRole: 'وحدة الملفات الخاصة',
    format: 'ملف خاص',
  },
  {
    slug: 'analysis-1',
    title: 'تحليل: قراءة في أبعاد حدث بارز وانعكاساته المحتملة',
    subtitle: 'عنوان فرعي للتحليل يحدد زاوية القراءة والإطار الذي ينطلق منه الكاتب.',
    excerpt: 'مقتطف تجريبي من التحليل يبرز الفكرة المحورية ويطرح سؤالاً مفتوحاً للنقاش.',
    category: 'politics',
    image: '/images/politics.png',
    date: '٣٠ نوفمبر ٢٠٢٦',
    time: 'منذ ساعتين',
    readTime: 9,
    author: 'اسم الكاتب',
    authorRole: 'محلل سياسي',
    format: 'تحليل',
  },
  {
    slug: 'analysis-2',
    title: 'تحليل: ما الذي تعنيه الأرقام الأخيرة للمشهد الاقتصادي؟',
    subtitle: 'عنوان فرعي يوضح المؤشرات التي يتناولها التحليل وسياقها الزمني.',
    excerpt: 'مقتطف تجريبي يشرح العلاقة بين المؤشرات وحياة الناس اليومية بلغة مبسطة.',
    category: 'economy',
    image: '/images/economy.png',
    date: '٢٩ نوفمبر ٢٠٢٦',
    time: 'أمس',
    readTime: 7,
    author: 'اسم الكاتب',
    authorRole: 'محلل اقتصادي',
    format: 'تحليل',
  },
  {
    slug: 'analysis-3',
    title: 'تحليل: سيناريوهات مفتوحة أمام مرحلة تقنية جديدة',
    subtitle: 'عنوان فرعي يستعرض الاحتمالات المطروحة وأبرز العوامل المؤثرة فيها.',
    excerpt: 'مقتطف تجريبي يقارن بين عدة مسارات ممكنة ويضع كل منها في ميزان التحليل.',
    category: 'technology',
    image: '/images/tech.png',
    date: '٢٨ نوفمبر ٢٠٢٦',
    time: 'منذ يومين',
    readTime: 8,
    author: 'اسم الكاتب',
    authorRole: 'باحث وكاتب',
    format: 'تحليل',
  },
  {
    slug: 'report-1',
    title: 'تقرير ميداني: قصة من الميدان تُروى بالصورة والكلمة',
    subtitle: 'عنوان فرعي للتقرير يحدد المكان والزمان وزاوية التغطية.',
    excerpt: 'مقدمة تجريبية لتقرير ميداني ينقل تفاصيل المكان وأصوات الناس فيه.',
    category: 'society',
    image: '/images/society.png',
    date: '٢٨ نوفمبر ٢٠٢٦',
    time: 'منذ يومين',
    readTime: 12,
    author: 'اسم المراسل',
    authorRole: 'مراسل ميداني',
    format: 'تقرير',
  },
  {
    slug: 'report-2',
    title: 'تقرير: عنوان تحقيق استقصائي يتتبع خيوط قضية عامة',
    subtitle: 'عنوان فرعي يلخص منهجية التحقيق والمصادر التي اعتمد عليها.',
    excerpt: 'مقدمة تجريبية لتحقيق استقصائي يعتمد على الوثائق والبيانات والمقابلات.',
    category: 'economy',
    image: '/images/economy.png',
    date: '٢٧ نوفمبر ٢٠٢٦',
    time: 'منذ ٣ أيام',
    readTime: 15,
    author: 'فريق التحرير',
    authorRole: 'وحدة التحقيقات',
    format: 'تقرير',
  },
  {
    slug: 'report-3',
    title: 'تقرير: رحلة صحفية بين المدن والذاكرة والتراث',
    subtitle: 'عنوان فرعي يعرّف بمحطات الرحلة والقصص التي جمعها الفريق.',
    excerpt: 'مقدمة تجريبية لتقرير مصور يأخذ القارئ في جولة بين أماكن وحكايات.',
    category: 'culture',
    image: '/images/culture.png',
    date: '٢٦ نوفمبر ٢٠٢٦',
    time: 'منذ ٤ أيام',
    readTime: 11,
    author: 'اسم المراسل',
    authorRole: 'مراسل ثقافي',
    format: 'تقرير',
  },
]

export const allArticles: Article[] = [...articles, ...reports]

const placeholderBreaking: string[] = [
  'نص تجريبي لخبر عاجل يُستبدل بالمحتوى الفعلي عند النشر',
  'مساحة مخصصة لعنوان عاجل ثانٍ يظهر في شريط الأخبار',
  'عنوان عاجل قصير يتم تحديثه مباشرة من غرفة الأخبار',
  'نص بديل لتنبيه إخباري مهم يُكتب هنا بصياغة موجزة',
  'سطر تجريبي لمتابعة عاجلة لتطورات حدث جارٍ',
]

// شريط العاجل بيتحدّث كل نص ساعة في lib/breaking-live.ts، ولو مفيش عاجل
// بيفضل على أهم أخبار اليوم، وآخر حل العناوين التجريبية.
export const breakingNews: string[] = breakingLive.length
  ? breakingLive
  : liveNews.breaking.length
    ? liveNews.breaking
    : placeholderBreaking

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug)
}

export function getArticle(slug: string): Article | undefined {
  return allArticles.find((a) => a.slug === slug)
}

export function getArticlesByCategory(slug: CategorySlug): Article[] {
  return allArticles.filter((a) => a.category === slug)
}

export function getRelated(article: Article, count = 3): Article[] {
  const sameCategory = allArticles.filter(
    (a) => a.category === article.category && a.slug !== article.slug,
  )
  const others = allArticles.filter(
    (a) => a.category !== article.category && a.slug !== article.slug,
  )
  return [...sameCategory, ...others].slice(0, count)
}

export function categoryName(slug: CategorySlug): string {
  return getCategory(slug)?.name ?? ''
}

const arabicDigits = '٠١٢٣٤٥٦٧٨٩'

export function toArabicDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => arabicDigits[Number(d)])
}

export function pad(value: number): string {
  return toArabicDigits(String(value).padStart(2, '0'))
}
