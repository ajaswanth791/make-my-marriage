import type { Metadata } from 'next'
import { LoginScreen } from '@/components/auth/login-screen'

export const metadata: Metadata = { title: 'Sign in | Make My Marriage' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>
}) {
  const { lang } = await searchParams
  return <LoginScreen initialLocale={lang === 'te' ? 'te' : 'en'} />
}
