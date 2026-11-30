import Link from 'next/link'
import { Logo } from '@/components/site/logo'
import { NewsletterForm } from '@/components/site/newsletter-form'
import { socialLinks } from '@/components/site/social-icons'
import { categories } from '@/lib/news-data'

const visualLinks = ['إنفوجراف', 'خرائط', 'بيانات', 'قصص مصورة']
const depthLinks = ['تقارير', 'تحليلات', 'ملفات خاصة']
const aboutLinks = ['من نحن', 'فريق التحرير', 'ميثاق النشر', 'اتصل بنا', 'سياسة الخصوصية', 'شروط الاستخدام']

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-xs font-bold text-signal">
        <span className="h-px w-5 bg-signal" aria-hidden="true" />
        {title}
      </h3>
      <ul className="mt-5 flex flex-col gap-3 text-sm">{children}</ul>
    </div>
  )
}

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-navy-deep text-white">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 md:px-6">
        <div id="newsletter" className="grid gap-10 border-b border-white/15 py-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Logo inverted />
            <p className="mt-8 max-w-xl font-display text-3xl font-black leading-[1.4] md:text-5xl">
              كل حدث له <span className="text-signal">نبض.</span>
            </p>
            <p className="mt-4 max-w-lg leading-relaxed text-white/60">
              منصة إعلامية عربية رقمية تروي الحدث بالكلمة والصورة والبيانات، وتمنح القارئ السياق
              الذي يحتاجه لفهم ما يجري.
            </p>
          </div>
          <div className="lg:col-span-5 lg:pt-4">
            <h3 className="font-display text-xl font-bold">النشرة الصباحية</h3>
            <p className="mt-2 text-sm text-white/60">
              أهم القصص والتحليلات في بريدك كل صباح، باختصار ووضوح.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 py-12 md:grid-cols-4">
          <FooterColumn title="الأقسام">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="text-white/75 transition-colors hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </FooterColumn>
          <FooterColumn title="صحافة مرئية">
            {visualLinks.map((l) => (
              <li key={l}>
                <Link href="/#visual" className="text-white/75 transition-colors hover:text-white">
                  {l}
                </Link>
              </li>
            ))}
          </FooterColumn>
          <FooterColumn title="عمق وسياق">
            {depthLinks.map((l) => (
              <li key={l}>
                <Link href="/#reports" className="text-white/75 transition-colors hover:text-white">
                  {l}
                </Link>
              </li>
            ))}
          </FooterColumn>
          <FooterColumn title="عن نبض الحدث">
            {aboutLinks.map((l) => (
              <li key={l}>
                <Link href="/" className="text-white/75 transition-colors hover:text-white">
                  {l}
                </Link>
              </li>
            ))}
          </FooterColumn>
        </div>

        <div className="flex flex-col-reverse items-start justify-between gap-6 border-t border-white/15 py-6 md:flex-row md:items-center">
          <p className="text-xs text-white/50">
            {'© ٢٠٢٦ نبض الحدث. جميع الحقوق محفوظة.'}
          </p>
          <ul className="flex items-center gap-1" aria-label="حساباتنا على الشبكات الاجتماعية">
            {socialLinks.map(({ label, icon: Icon }) => (
              <li key={label}>
                <a
                  href="#"
                  aria-label={label}
                  className="flex size-10 items-center justify-center border border-white/15 text-white/80 transition-colors hover:border-signal hover:bg-signal hover:text-white"
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
