import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PublicShell } from '@/components/layouts/public-shell'
import { Providers } from '@/providers/providers'

describe('public shell', () => {
  it('renders the project title and switches the document to Telugu', () => {
    render(
      <Providers>
        <PublicShell />
      </Providers>,
    )
    expect(
      screen.getByRole('heading', { name: 'Make My Marriage' }),
    ).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'తెలుగు' }))
    expect(screen.getByRole('heading', { name: 'నా పెళ్లి' })).toBeVisible()
    expect(document.documentElement).toHaveAttribute('lang', 'te')
    expect(screen.getByRole('button', { name: 'తెలుగు' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('switches between dark and light themes', async () => {
    render(
      <Providers>
        <PublicShell />
      </Providers>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Dark' }))
    await waitFor(() => expect(document.documentElement).toHaveClass('dark'))
    fireEvent.click(screen.getByRole('button', { name: 'Light' }))
    await waitFor(() => expect(document.documentElement).toHaveClass('light'))
  })
})
