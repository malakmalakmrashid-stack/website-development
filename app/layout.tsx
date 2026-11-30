import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans_Arabic, Noto_Kufi_Arabic } from 'next/font/google'
import { SiteHeader } from '@/components/site/site-header'
import { BreakingTicker } from '@/components/site/breaking-ticker'
import { SiteFooter } from '@/components/site/site-footer'
import './globals.css'

const plex = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
})

const kufi = Noto_Kufi_Arabic({
  subsets: ['arabic'],
  weight: ['500', '600', '700', '800', '900'],
  variable: '--font-kufi',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'نبض الحدث — كل حدث له نبض.',
    template: '%s | نبض الحدث',
  },
  description:
    'نبض الحدث منصة إعلامية عربية رقمية تقدم الأخبار والتقارير والتحليلات والصحافة المرئية بأسلوب تحريري معاصر.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#13203f',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${plex.variable} ${kufi.variable}`}>
      <body className="antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[100] focus:bg-signal focus:px-4 focus:py-2 focus:text-white"
        >
          انتقل إلى المحتوى
        </a>
        <SiteHeader />
        <BreakingTicker />
        <main id="main">{children}</main>
        <SiteFooter />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
