import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ManagerSession } from '@/components/auth/manager-session'

export const metadata: Metadata = {
  title: 'Manager workspace | Make My Marriage',
  robots: { index: false, follow: false },
}

export default async function ManagerPage() {
  const sessionCookies = await cookies()
  if (
    !['mmm-access', '__Host-mmm-access', 'mmm-csrf', '__Host-mmm-csrf'].some(
      (name) => sessionCookies.has(name),
    )
  ) {
    redirect('/login')
  }
  return <ManagerSession />
}
