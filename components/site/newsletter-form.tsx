'use client'

import { useState } from 'react'
import { ArrowLeft, Check } from 'lucide-react'

export function NewsletterForm() {
  const [done, setDone] = useState(false)

  if (done) {
    return (
      <p className="mt-6 flex items-center gap-3 border border-white/20 px-4 py-4 text-sm" role="status">
        <Check className="size-5 text-signal" aria-hidden="true" />
        شكراً لك، تم تسجيل اهتمامك بالنشرة (نموذج تجريبي).
      </p>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setDone(true)
      }}
      className="mt-6 flex border border-white/25 focus-within:border-white"
    >
      <label htmlFor="newsletter-email" className="sr-only">
        البريد الإلكتروني
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        dir="rtl"
        placeholder="بريدك الإلكتروني"
        className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm placeholder:text-white/40 focus:outline-none"
      />
      <button
        type="submit"
        className="flex items-center gap-2 bg-signal px-5 text-sm font-bold transition-colors hover:bg-white hover:text-navy-deep"
      >
        اشترك
        <ArrowLeft className="size-4" aria-hidden="true" />
      </button>
    </form>
  )
}
