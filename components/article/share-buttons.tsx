'use client'

import { useState } from 'react'
import { Check, Link2, Mail, Send, Share2 } from 'lucide-react'
import { XIcon } from '@/components/site/social-icons'
import { cn } from '@/lib/utils'

export function ShareButtons({
  title,
  orientation = 'horizontal',
}: {
  title: string
  orientation?: 'horizontal' | 'vertical'
}) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url: window.location.href })
      } catch {}
    } else {
      copy()
    }
  }

  const btn =
    'flex size-10 items-center justify-center border border-ink/20 text-ink transition-colors hover:border-signal hover:bg-signal hover:text-white'

  return (
    <div className={cn('flex gap-2', orientation === 'vertical' && 'flex-col')}>
      <a href="#" aria-label="مشاركة على إكس" className={btn}>
        <XIcon className="size-4" />
      </a>
      <a href="#" aria-label="مشاركة على تيليجرام" className={btn}>
        <Send className="size-4" />
      </a>
      <a href="#" aria-label="مشاركة عبر البريد" className={btn}>
        <Mail className="size-4" />
      </a>
      <button type="button" onClick={copy} aria-label={copied ? 'تم نسخ الرابط' : 'نسخ الرابط'} className={btn}>
        {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
      </button>
      <button type="button" onClick={nativeShare} aria-label="مشاركة" className={cn(btn, 'bg-navy text-white border-navy')}>
        <Share2 className="size-4" />
      </button>
    </div>
  )
}
