'use client'

import { PublicHome } from '@/components/layouts/public-home'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { messages, type Locale } from '@/i18n/messages'

function Monogram({
  className,
  background,
}: {
  className: string
  background: string
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 64 64"
    >
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="10"
        fill={background}
        stroke="#D4AC60"
        strokeWidth="2"
      />
      <path
        d="M14 48V24L23 33L32 20L41 33L50 24V48"
        stroke="#F4F4F5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3.5"
      />
      <path
        d="M10 21L32 10L54 21"
        stroke="#D4AC60"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
    </svg>
  )
}

function Brand({ title }: { title: string }) {
  return (
    <a
      className="flex shrink-0 items-center gap-3"
      href="#top"
      aria-label={title}
    >
      <Monogram className="size-9 shrink-0" background="#701C3B" />
      <span className="font-serif text-lg font-bold tracking-tight text-foreground">
        {title}
      </span>
    </a>
  )
}

export function PublicShell() {
  const [locale, setLocale] = useState<Locale>('en')
  const [menuOpen, setMenuOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const copy = messages[locale]
  const loginHref = locale === 'te' ? '/login?lang=te' : '/login'
  const nav = [
    { href: '#features', label: copy.features },
    { href: '#how-it-works', label: copy.howItWorks },
    { href: '#experience', label: copy.experience },
  ]

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return (
    <div
      id="top"
      className="public-site min-h-dvh overflow-x-clip bg-background text-foreground"
    >
      <header className="relative z-10 border-b border-primary/10 bg-background/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 lg:px-6">
          <Brand title={copy.title} />
          <nav
            aria-label={copy.navigation}
            className="hidden items-center gap-8 lg:flex"
          >
            {nav.map((item) => (
              <a
                key={item.href}
                className="text-sm font-semibold transition-colors hover:text-primary"
                href={item.href}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              className="rounded-full border border-primary/20 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/5"
              onClick={() => setLocale(locale === 'en' ? 'te' : 'en')}
              type="button"
              aria-label={locale === 'en' ? 'తెలుగు' : 'English'}
              title={copy.language}
            >
              {locale === 'en' ? 'తెలుగు' : 'English'}
            </button>
            <button
              className="hidden rounded-full border border-primary/20 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/5 sm:inline-flex"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              type="button"
              aria-label={copy.appearance}
              title={copy.appearance}
            >
              {theme === 'dark' ? copy.light : copy.dark}
            </button>
            <Link
              className="hidden min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-home-on-primary sm:inline-flex"
              href={loginHref}
            >
              {copy.login}
            </Link>
            <button
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? copy.closeMenu : copy.menu}
              className="grid size-9 place-items-center rounded-md text-primary lg:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              type="button"
            >
              <span aria-hidden="true" className="text-2xl leading-none">
                {menuOpen ? '×' : '☰'}
              </span>
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label={copy.navigation}
            className="border-t border-primary/10 px-5 pb-5 pt-3 lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {nav.map((item) => (
                <a
                  key={item.href}
                  className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-primary/5"
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <button
                className="rounded-md px-3 py-2 text-left text-sm font-semibold sm:hidden"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                type="button"
              >
                {copy.appearance}: {theme === 'dark' ? copy.light : copy.dark}
              </button>
              <Link
                href={loginHref}
                className="rounded-md px-3 py-2 text-sm font-semibold text-primary sm:hidden"
              >
                {copy.login}
              </Link>
            </div>
          </nav>
        )}
      </header>

      <PublicHome copy={copy} loginHref={loginHref} />

      <footer className="bg-[#141820] px-4 py-6 text-white md:px-6 md:py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 md:flex-row md:justify-between md:gap-4">
          <div className="flex flex-col items-center gap-1 md:flex-row md:gap-2">
            <Monogram
              className="hidden size-7 shrink-0 md:block"
              background="#1B1F27"
            />
            <span className="font-serif text-base font-semibold md:text-lg">
              {copy.title}
            </span>
            <span className="text-center text-xs font-semibold text-[#A1A1AA] md:hidden">
              {copy.footerMobile}
            </span>
            <span className="hidden text-xs font-semibold text-[#A1A1AA] md:inline">
              · {copy.footerHeritage}
            </span>
          </div>
          <nav
            aria-label={copy.footerNavigation}
            className="hidden flex-wrap items-center justify-end gap-x-6 gap-y-2 text-xs font-semibold text-[#A1A1AA] md:flex"
          >
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="py-1 hover:text-white focus-visible:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  )
}
