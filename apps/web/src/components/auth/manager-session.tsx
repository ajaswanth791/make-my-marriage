'use client'

import { useEffect, useState } from 'react'
import { ApiError } from '@/lib/api-client'
import {
  authCsrf,
  authRequest,
  currentManager,
  withSessionLock,
  type ManagerProfile,
} from '@/lib/auth-client'

export function ManagerSession() {
  const [manager, setManager] = useState<ManagerProfile>()
  const [failure, setFailure] = useState('')
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    let active = true
    async function check() {
      try {
        const profile = await currentManager()
        if (!active) return
        if (!profile || profile.role !== 'manager')
          window.location.replace('/login')
        else {
          setFailure('')
          setManager(profile)
        }
      } catch (error) {
        if (!active) return
        setManager(undefined)
        if (error instanceof ApiError && [401, 403].includes(error.status))
          window.location.replace('/login')
        else
          setFailure(
            'Could not verify your session. Reload the page to try again.',
          )
      }
    }
    void check()
    function onVisibility() {
      if (document.visibilityState === 'visible') void check()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  async function signOut() {
    setSigningOut(true)
    setFailure('')
    try {
      await withSessionLock(async () => {
        if (authCsrf()) await authRequest('/auth/logout')
      })
      window.location.replace('/login')
    } catch {
      setFailure('Could not sign out. Try again.')
      setSigningOut(false)
    }
  }

  return (
    <main className="public-site grid min-h-dvh place-items-center bg-home-panel p-5 text-foreground">
      <div className="w-full max-w-lg rounded-xl border border-input bg-background p-7">
        {manager ? (
          <>
            <h1 className="font-serif text-3xl font-semibold">
              Manager workspace
            </h1>
            <p className="mt-3 break-all text-home-muted">
              Signed in as {manager.email}
            </p>
            <button
              type="button"
              onClick={() => void signOut()}
              disabled={signingOut}
              className="mt-6 min-h-11 rounded-lg bg-primary px-4 text-home-on-primary disabled:opacity-60"
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </>
        ) : (
          !failure && <p role="status">Checking your session…</p>
        )}
        {failure && (
          <p role="alert" className="mt-3 text-primary">
            {failure}
          </p>
        )}
      </div>
    </main>
  )
}
