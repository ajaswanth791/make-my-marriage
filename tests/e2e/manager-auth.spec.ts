import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { expect, test } from '@playwright/test'

const uri = process.env.MMM_E2E_AUTH_MONGO_URI
const fixedDb = process.env.MMM_E2E_AUTH_FIXED_DB
const email = 'manager@example.test'
const password = randomBytes(20).toString('base64url')
const fixtureCollections = [
  'users',
  'auth_sessions',
  'auth_tokens',
  'auth_login_limits',
  'schema_migrations',
]
let fixturesOwned = false

function apiCommand(args: string[], input = '') {
  const parsed = uri ? new URL(uri) : undefined
  const databaseName = parsed?.pathname.slice(1)
  if (
    !parsed ||
    !['mongodb:', 'mongodb+srv:'].includes(parsed.protocol) ||
    !(
      /^make_my_marriage_e2e_[a-f0-9]{32}$/.test(databaseName ?? '') ||
      (fixedDb === databaseName && /test|e2e/i.test(databaseName ?? ''))
    )
  ) {
    throw new Error('Auth fixtures require an isolated e2e database')
  }
  return spawnSync('pnpm', ['--filter', '@mmm/api', ...args], {
    input,
    encoding: 'utf8',
    env: { ...process.env, NODE_ENV: 'test', MONGODB_URI: uri },
  })
}

test.describe('manager sessions against MongoDB', () => {
  test.describe.configure({ timeout: 60_000 })
  test.skip(!uri, 'Auth fixtures require an isolated test database')
  test.beforeAll(() => {
    if (fixedDb) {
      const probe = apiCommand([
        'exec',
        'node',
        '-e',
        `
        const mongoose = require('mongoose')
        async function check() {
          const conn = await mongoose.createConnection(process.env.MONGODB_URI).asPromise()
          try {
            const names = (await conn.db.listCollections({}, { nameOnly: true }).toArray()).map(item => item.name)
            if (${JSON.stringify(fixtureCollections)}.some(name => names.includes(name))) process.exitCode = 1
          } finally { await conn.close() }
        }
        check().catch(() => { process.exitCode = 1 })
        `,
      ])
      expect(
        probe.status,
        'Test database already contains auth collections',
      ).toBe(0)
    }
    fixturesOwned = true
    expect(apiCommand(['auth:migrate']).status).toBe(0)
    expect(
      apiCommand(['auth:create-manager', email], password + '\n').status,
    ).toBe(0)
    expect(
      apiCommand(
        ['auth:create-manager', 'second@example.test'],
        password + '\n',
      ).status,
    ).toBe(1)
  })
  test.afterAll(() => {
    if (!uri || !fixturesOwned) return
    expect(
      apiCommand([
        'exec',
        'node',
        '-e',
        `
      const mongoose = require('mongoose')
      async function cleanup() {
        const conn = await mongoose.createConnection(process.env.MONGODB_URI).asPromise()
        try {
          if (${JSON.stringify(Boolean(fixedDb))}) {
            const existing = (await conn.db.listCollections({}, { nameOnly: true }).toArray()).map(item => item.name)
            for (const name of ${JSON.stringify(fixtureCollections)}) {
              if (existing.includes(name)) await conn.db.collection(name).drop()
            }
          } else {
            await conn.dropDatabase()
          }
        } finally { await conn.close() }
      }
      cleanup().catch(() => { process.exitCode = 1 })
    `,
      ]).status,
    ).toBe(0)
  })

  test('rejects anonymous access and invalid credentials, rotates refresh and signs out', async ({
    page,
    baseURL,
  }) => {
    await page.goto('/manager')
    await expect(page).toHaveURL(/\/login$/)
    expect((await page.request.get('/api/v1/users/me')).status()).toBe(401)
    await page.getByLabel('Email address').fill(email)
    await page
      .getByLabel('Password', { exact: true })
      .fill('incorrect password')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await expect(page.locator('form').getByRole('alert')).toHaveText(
      'The email or password is incorrect.',
    )
    expect(
      (
        await page.request.post('/api/v1/auth/login', {
          headers: {
            Origin: 'https://different.example.test',
            'X-MMM-Request': '1',
          },
          data: { email, password },
        })
      ).status(),
    ).toBe(403)
    await page.getByLabel('Password', { exact: true }).fill(password)
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: 'Manager workspace' }),
    ).toBeVisible()
    const cookies = await page.context().cookies()
    const csrf = cookies.find((cookie) => cookie.name === 'mmm-csrf')?.value
    const refresh = cookies.find((cookie) => cookie.name === 'mmm-refresh')
    expect(refresh).toMatchObject({
      httpOnly: true,
      sameSite: 'Lax',
      path: '/api/v1/auth',
    })
    const headers = { Origin: baseURL!, 'X-MMM-Request': '1' }
    expect(
      (await page.request.post('/api/v1/auth/refresh', { headers })).status(),
    ).toBe(403)
    expect(
      (
        await page.request.post('/api/v1/auth/refresh', {
          headers: { ...headers, 'X-CSRF-Token': csrf! },
        })
      ).status(),
    ).toBe(200)
    const renewed = (await page.context().cookies()).find(
      (cookie) => cookie.name === 'mmm-refresh',
    )
    expect(renewed?.value !== refresh?.value).toBe(true)
    await page.getByRole('button', { name: 'Sign out' }).click()
    await expect(page).toHaveURL(/\/login$/)
    expect((await page.request.get('/api/v1/users/me')).status()).toBe(401)
  })

  test('a second sign-in invalidates the first browser session', async ({
    browser,
    page,
  }) => {
    async function login(target: typeof page) {
      await target.goto('/login')
      await target.getByLabel('Email address').fill(email)
      await target.getByLabel('Password', { exact: true }).fill(password)
      await target.getByRole('button', { name: 'Sign in', exact: true }).click()
      await expect(
        target.getByRole('heading', { name: 'Manager workspace' }),
      ).toBeVisible()
    }
    await login(page)
    const other = await browser.newContext()
    try {
      const second = await other.newPage()
      await login(second)
      expect((await page.request.get('/api/v1/users/me')).status()).toBe(401)
      expect((await second.request.get('/api/v1/users/me')).status()).toBe(200)
    } finally {
      await other.close()
    }
  })
})
