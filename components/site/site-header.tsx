'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, Search, X } from 'lucide-react'
import { Logo } from '@/components/site/logo'
import { categories, pad } from '@/lib/news-data'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', label: 'الرئيسية' },
  ...categories.map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
]

const extraItems = [
  { href: '/#world', label: 'أخبار عالمية' },
  { href: '/#visual', label: 'صحافة مرئية' },
  { href: '/#reports', label: 'تقارير وتحليلات' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen && !searchOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setSearchOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [menuOpen, searchOpen])

  const closeAll = () => {
    setMenuOpen(false)
    setSearchOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="hidden bg-navy-deep text-white md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-xs">
          <span className="text-white/70">الأحد، ٣٠ نوفمبر ٢٠٢٦ — النسخة الرقمية</span>
          <div className="flex items-center gap-6">
            <Link href="/#newsletter" className="text-white/70 transition-colors hover:text-white">
              النشرة البريدية
            </Link>
            <span className="flex items-center gap-2 font-bold">
              <span className="size-1.5 animate-pulse bg-signal" aria-hidden="true" />
              بث مباشر
            </span>
          </div>
        </div>
      </div>

      <div className="border-b-2 border-ink">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 md:px-6 md:py-4">
          <Logo />

          <nav aria-label="التنقل الرئيسي" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navItems.map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative px-3 py-2 text-[15px] font-semibold transition-colors hover:text-signal',
                        "after:absolute after:inset-x-3 after:-bottom-[18px] after:h-[3px] after:origin-right after:scale-x-0 after:bg-signal after:transition-transform after:content-['']",
                        'hover:after:scale-x-100',
                        active && 'text-signal after:scale-x-100',
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex size-10 items-center justify-center text-ink transition-colors hover:bg-ink hover:text-white"
              aria-label="فتح البحث"
            >
              <Search className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex size-10 items-center justify-center bg-navy text-white transition-colors hover:bg-signal lg:hidden"
              aria-label="فتح القائمة"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="القائمة"
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-navy-deep text-white animate-in fade-in duration-200 lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-white/15 px-4 py-3">
            <Logo inverted showTagline={false} />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex size-10 items-center justify-center bg-signal"
              aria-label="إغلاق القائمة"
            >
              <X className="size-5" />
            </button>
          </div>
          <nav aria-label="قائمة الجوال" className="flex-1 px-4 py-6">
            <ul className="flex flex-col">
              {navItems.map((item, i) => (
                <li key={item.href} className="border-b border-white/10">
                  <Link
                    href={item.href}
                    onClick={closeAll}
                    className="flex items-baseline gap-4 py-4 transition-colors hover:text-signal"
                  >
                    <span className="w-6 text-xs font-bold text-signal">{pad(i + 1)}</span>
                    <span className="font-display text-2xl font-bold">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-8 flex flex-wrap gap-3">
              {extraItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeAll}
                    className="block border border-white/25 px-4 py-2 text-sm font-semibold hover:border-signal hover:bg-signal"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="px-4 pb-8 text-sm text-white/50">كل حدث له نبض.</p>
        </div>
      )}

      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="البحث"
          className="fixed inset-0 z-50 bg-navy-deep/[0.97] text-white animate-in fade-in duration-200"
        >
          <div className="mx-auto flex max-w-4xl flex-col px-4 pt-6 md:px-6 md:pt-10">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="flex size-11 items-center justify-center border border-white/25 hover:bg-signal hover:border-signal"
                aria-label="إغلاق البحث"
              >
                <X className="size-5" />
              </button>
            </div>
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="mt-12 flex items-center gap-4 border-b-2 border-white pb-4 md:mt-20"
            >
              <label htmlFor="site-search" className="sr-only">
                ابحث في الموقع
              </label>
              <Search className="size-7 shrink-0 text-signal" aria-hidden="true" />
              <input
                id="site-search"
                type="search"
                autoFocus
                placeholder="ابحث في نبض الحدث…"
                className="w-full bg-transparent font-display text-2xl font-bold placeholder:text-white/35 focus:outline-none md:text-4xl"
              />
            </form>
            <p className="mt-10 text-xs font-bold text-white/50">تصفّح حسب القسم</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    onClick={closeAll}
                    className="block border border-white/20 px-4 py-2 text-sm font-semibold transition-colors hover:border-signal hover:bg-signal"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </header>
  )
}
