import type { ReactNode } from 'react'

export default function Layout({ children }: { children: ReactNode }) {
  return <div data-portal="direct-access">{children}</div>
}
