import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PublicShell } from '@/components/layouts/public-shell'
import { messages } from '@/i18n/messages'
import { Providers } from '@/providers/providers'

describe('public shell', () => {
  it('renders the home page and switches the document to Telugu', () => {
    render(
      <Providers>
        <PublicShell />
      </Providers>,
    )
    expect(
      screen.getByRole('heading', { level: 1, name: messages.en.hero }),
    ).toBeVisible()
    expect(screen.getByText(messages.en.heroDescription)).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'తెలుగు' }))
    expect(
      screen.getByRole('heading', { level: 1, name: messages.te.hero }),
    ).toBeVisible()
    expect(screen.getByText(messages.te.heroDescription)).toBeVisible()
    expect(document.documentElement).toHaveAttribute('lang', 'te')
    expect(screen.getByRole('button', { name: 'English' })).toBeVisible()
  })

  it('switches between dark and light themes', async () => {
    render(
      <Providers>
        <PublicShell />
      </Providers>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Appearance' }))
    await waitFor(() => expect(document.documentElement).toHaveClass('dark'))
    fireEvent.click(screen.getByRole('button', { name: 'Appearance' }))
    await waitFor(() => expect(document.documentElement).toHaveClass('light'))
  })

  it('opens mobile navigation with a working sign-in link', () => {
    render(
      <Providers>
        <PublicShell />
      </Providers>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    const mobileNavigation = document.getElementById('mobile-navigation')!
    const features = within(mobileNavigation).getByRole('link', {
      name: 'Features',
    })
    expect(features).toHaveAttribute('href', '#features')
    expect(
      within(mobileNavigation).getByRole('link', { name: 'Log in' }),
    ).toHaveAttribute('href', '/login')
  })
})
