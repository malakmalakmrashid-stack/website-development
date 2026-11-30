import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-start px-4 py-24 md:px-6">
      <span className="text-stroke font-display text-[8rem] font-black leading-none text-navy">٤٠٤</span>
      <h1 className="mt-6 font-display text-3xl font-black md:text-4xl">الصفحة غير موجودة</h1>
      <p className="mt-3 text-muted-foreground">ربما نُقل المحتوى أو تغيّر رابطه.</p>
      <Link href="/" className="mt-8 bg-signal px-6 py-3 text-sm font-bold text-white hover:bg-navy">
        العودة إلى الرئيسية
      </Link>
    </section>
  )
}
