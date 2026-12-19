'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { messages, type Locale } from '@/i18n/messages'

export function PublicShell() {
  const [locale, setLocale] = useState<Locale>('en')
  const { setTheme } = useTheme()
  const copy = messages[locale]

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-6 py-6 sm:px-10">
      <header className="flex flex-wrap justify-end gap-3">
        <div
          aria-label={copy.language}
          className="flex items-center gap-2"
          role="group"
        >
          <Button
            aria-pressed={locale === 'en'}
            lang="en"
            onClick={() => setLocale('en')}
          >
            English
          </Button>
          <Button
            aria-pressed={locale === 'te'}
            lang="te"
            onClick={() => setLocale('te')}
          >
            తెలుగు
          </Button>
        </div>
        <div
          aria-label={copy.appearance}
          className="flex items-center gap-2"
          role="group"
        >
          <Button onClick={() => setTheme('light')}>{copy.light}</Button>
          <Button onClick={() => setTheme('dark')}>{copy.dark}</Button>
          <Button onClick={() => setTheme('system')}>{copy.system}</Button>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center py-20 text-center">
        <div className="flex max-w-3xl flex-col items-center gap-6">
          <h1 className="border-y border-accent px-4 py-8 font-serif text-4xl font-semibold text-primary sm:px-8 sm:text-6xl">
            {copy.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed sm:text-lg">
            {copy.description}
          </p>
        </div>
      </main>
    </div>
  )
}
