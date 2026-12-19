import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Providers } from '@/providers/providers'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'Make My Marriage',
  description:
    'Plan your wedding celebrations, coordinate guests, and share memories in one private place.',
}

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
