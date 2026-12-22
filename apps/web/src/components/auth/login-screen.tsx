'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ApiError } from '@/lib/api-client'
import { authRequest, withSessionLock } from '@/lib/auth-client'
import { messages, type Locale } from '@/i18n/messages'

const loginSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
})

const copy = {
  en: {
    title: 'Sign in to your portal',
    subtitle: 'Sign in with your manager account.',
    welcome: 'A composed home for every wedding role.',
    email: 'Email address',
    password: 'Password',
    show: 'Show',
    hide: 'Hide',
    submit: 'Sign in',
    submitting: 'Signing in…',
    home: 'Back to home',
    requiredEmail: 'Enter a valid email address.',
    requiredPassword: 'Enter your password.',
    invalid: 'The email or password is incorrect.',
    limited: 'Too many sign-in attempts. Try again later.',
    unavailable: 'Sign-in is temporarily unavailable. Try again.',
  },
  te: {
    title: 'మీ పోర్టల్‌లోకి ప్రవేశించండి',
    subtitle: 'మీ నిర్వాహక ఖాతాతో లాగిన్ అవ్వండి.',
    welcome: 'వివాహంలో ప్రతి పాత్రకూ ఒకే వేదిక.',
    email: 'ఈమెయిల్ చిరునామా',
    password: 'పాస్‌వర్డ్',
    show: 'చూడండి',
    hide: 'దాచండి',
    submit: 'లాగిన్',
    submitting: 'లాగిన్ అవుతోంది…',
    home: 'హోమ్ పేజీకి తిరిగి వెళ్లండి',
    requiredEmail: 'సరైన ఈమెయిల్ చిరునామాను ఇవ్వండి.',
    requiredPassword: 'మీ పాస్‌వర్డ్ ఇవ్వండి.',
    invalid: 'ఈమెయిల్ లేదా పాస్‌వర్డ్ తప్పుగా ఉంది.',
    limited: 'చాలాసార్లు ప్రయత్నించారు. కొంతసేపటి తర్వాత ప్రయత్నించండి.',
    unavailable: 'ప్రస్తుతం లాగిన్ అందుబాటులో లేదు. మళ్లీ ప్రయత్నించండి.',
  },
} as const

const inputStyle =
  'h-12 w-full rounded-lg border border-input bg-background px-3 text-foreground focus-visible:outline-2 focus-visible:outline-primary'

export function LoginScreen({ initialLocale }: { initialLocale: Locale }) {
  const [locale, setLocale] = useState(initialLocale)
  const [showPassword, setShowPassword] = useState(false)
  const [failure, setFailure] = useState<
    'invalid' | 'limited' | 'unavailable'
  >()
  const { resolvedTheme, setTheme } = useTheme()
  const { register, handleSubmit, formState } = useForm<
    z.infer<typeof loginSchema>
  >({ resolver: zodResolver(loginSchema) })
  const t = copy[locale]
  useEffect(() => {
    document.documentElement.lang = locale
    return () => {
      document.documentElement.lang = 'en'
    }
  }, [locale])

  return (
    <div className="public-site min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-2">
      <aside className="relative hidden min-h-dvh flex-col justify-between overflow-hidden bg-[#141820] p-10 text-white lg:flex">
        <div className="absolute inset-0">
          <Image
            src="/images/mandapam.jpg"
            alt=""
            fill
            sizes="50vw"
            className="object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141820] to-transparent" />
        </div>
        <Link className="relative font-serif text-2xl font-semibold" href="/">
          {messages[locale].title}
        </Link>
        <p className="relative max-w-lg font-serif text-4xl font-semibold">
          {t.welcome}
        </p>
      </aside>
      <main className="flex min-h-dvh flex-col px-5 py-5 sm:px-8 lg:px-10">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="text-sm font-semibold text-primary lg:invisible"
          >
            {messages[locale].title}
          </Link>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
              }
              className="min-h-10 rounded-lg border border-input px-3 text-sm"
            >
              {resolvedTheme === 'dark'
                ? messages[locale].light
                : messages[locale].dark}
            </button>
            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'te' : 'en')}
              lang={locale === 'en' ? 'te' : 'en'}
              className="min-h-10 rounded-lg border border-input px-3 text-sm"
            >
              {locale === 'en' ? 'తెలుగు' : 'English'}
            </button>
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="font-serif text-3xl font-semibold sm:text-4xl">
            {t.title}
          </h1>
          <p className="mt-2 text-home-muted">{t.subtitle}</p>
          <form
            noValidate
            className="mt-8 space-y-5"
            onSubmit={handleSubmit(async (credentials) => {
              setFailure(undefined)
              try {
                await withSessionLock(() =>
                  authRequest('/auth/login', credentials),
                )
                window.location.replace('/manager')
              } catch (error) {
                setFailure(
                  error instanceof ApiError && error.status === 401
                    ? 'invalid'
                    : error instanceof ApiError && error.status === 429
                      ? 'limited'
                      : 'unavailable',
                )
              }
            })}
          >
            <div>
              <label
                className="mb-2 block text-sm font-semibold"
                htmlFor="login-email"
              >
                {t.email}
              </label>
              <input
                id="login-email"
                className={inputStyle}
                type="email"
                autoComplete="username"
                maxLength={254}
                aria-invalid={Boolean(formState.errors.email)}
                aria-describedby={
                  formState.errors.email ? 'login-email-error' : undefined
                }
                {...register('email')}
              />
              {formState.errors.email && (
                <p id="login-email-error" className="mt-1 text-sm text-primary">
                  {t.requiredEmail}
                </p>
              )}
            </div>
            <div>
              <label
                className="mb-2 block text-sm font-semibold"
                htmlFor="login-password"
              >
                {t.password}
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  className={inputStyle + ' pr-24'}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  maxLength={128}
                  aria-invalid={Boolean(formState.errors.password)}
                  aria-describedby={
                    formState.errors.password
                      ? 'login-password-error'
                      : undefined
                  }
                  {...register('password')}
                />
                <button
                  type="button"
                  aria-controls="login-password"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-1 px-2 text-sm font-semibold text-primary"
                >
                  {showPassword ? t.hide : t.show}
                </button>
              </div>
              {formState.errors.password && (
                <p
                  id="login-password-error"
                  className="mt-1 text-sm text-primary"
                >
                  {t.requiredPassword}
                </p>
              )}
            </div>
            {failure && (
              <p role="alert" className="text-sm text-primary">
                {t[failure]}
              </p>
            )}
            <button
              disabled={formState.isSubmitting}
              className="min-h-12 w-full rounded-lg bg-primary px-4 font-semibold text-home-on-primary disabled:opacity-60"
              type="submit"
            >
              {formState.isSubmitting ? t.submitting : t.submit}
            </button>
          </form>
          <Link
            href="/"
            className="mt-6 w-fit text-sm font-semibold text-primary hover:underline"
          >
            {t.home}
          </Link>
        </div>
      </main>
    </div>
  )
}
