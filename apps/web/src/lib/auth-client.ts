import type { components } from '@mmm/api-contracts'
import { ApiError } from './api-client'

export type ManagerProfile = components['schemas']['ManagerProfile']

export function authCsrf() {
  return document.cookie
    .split('; ')
    .map((cookie) => cookie.split('='))
    .find(([name]) => name === '__Host-mmm-csrf' || name === 'mmm-csrf')?.[1]
}

export async function authRequest(
  path: '/auth/login' | '/auth/refresh' | '/auth/logout' | '/users/me',
  input?: { email: string; password: string },
) {
  const csrf =
    path === '/auth/refresh' || path === '/auth/logout' ? authCsrf() : undefined
  const get = path === '/users/me'
  const response = await fetch('/api/v1' + path, {
    method: get ? 'GET' : 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      Accept: 'application/json, application/problem+json',
      ...(!get && { 'X-MMM-Request': '1' }),
      ...(csrf && { 'X-CSRF-Token': csrf }),
      ...(input && { 'Content-Type': 'application/json' }),
    },
    ...(input && { body: JSON.stringify(input) }),
  })
  if (!response.ok) throw new ApiError(response.status)
  return response.status === 204
    ? null
    : ((await response.json()) as { data: ManagerProfile }).data
}

let pending: Promise<ManagerProfile | null> | undefined

export async function withSessionLock<T>(
  operation: () => Promise<T>,
): Promise<T> {
  return navigator.locks
    ? await navigator.locks.request('mmm-session', operation)
    : await operation()
}

export function currentManager() {
  if (pending) return pending
  async function restore() {
    try {
      return await authRequest('/users/me')
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) throw error
      return authCsrf() ? authRequest('/auth/refresh') : null
    }
  }
  // Check current credentials after acquiring the lock, so another tab's
  // successful rotation can be reused without presenting the old refresh token.
  pending = withSessionLock(restore).finally(() => {
    pending = undefined
  })
  return pending
}
