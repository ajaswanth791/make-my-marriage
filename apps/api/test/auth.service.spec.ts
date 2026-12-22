import { createHash, randomBytes } from 'node:crypto'
import { Types } from 'mongoose'
import type { ApiConfig } from '../src/config/environment'
import { AuthRepository } from '../src/modules/auth/auth.repository'
import { AuthService, hashPassword } from '../src/modules/auth/auth.service'

describe('Manager authentication', () => {
  const userId = new Types.ObjectId()
  const sessionId = new Types.ObjectId()
  const email = 'manager@example.test'
  const password = 'correct horse battery staple'
  const config: ApiConfig = {
    port: 3001,
    host: '127.0.0.1',
    mongoUri: 'mongodb://127.0.0.1:27017/test',
    logLevel: 'silent',
    swaggerEnabled: false,
    authOrigins: new Set(['http://127.0.0.1:3000']),
    authSecureCookies: false,
    authSigningKey: randomBytes(32),
  }
  const repository = {
    countAttempt: jest.fn(),
    findManager: jest.fn(),
    beginSession: jest.fn(),
    removeSuccessfulAttempt: jest.fn(),
    getActiveManager: jest.fn(),
    useRefresh: jest.fn(),
  }
  const service = new AuthService(
    repository as unknown as AuthRepository,
    config,
  )
  let passwordHash: string

  beforeAll(async () => {
    passwordHash = await hashPassword(password)
  })

  beforeEach(() => {
    jest.clearAllMocks()
    repository.countAttempt.mockResolvedValue(1)
    repository.findManager.mockImplementation(async () => ({
      _id: userId,
      emailNormalized: email,
      passwordHash,
    }))
    repository.beginSession.mockResolvedValue(sessionId)
    repository.removeSuccessfulAttempt.mockResolvedValue(undefined)
  })

  it('rejects an invalid password without creating a session', async () => {
    await expect(
      service.login({ email, password: 'incorrect password' }, '127.0.0.1'),
    ).rejects.toMatchObject({ status: 401 })
    expect(repository.beginSession).not.toHaveBeenCalled()
  })

  it('enforces the account attempt limit before password verification', async () => {
    repository.countAttempt.mockResolvedValueOnce(1).mockResolvedValueOnce(6)
    await expect(
      service.login({ email, password }, '127.0.0.1'),
    ).rejects.toMatchObject({ status: 429 })
    expect(repository.findManager).not.toHaveBeenCalled()
  })

  it('issues a session bound access token and checks the active session', async () => {
    const signedIn = await service.login(
      { email: email.toUpperCase(), password },
      '127.0.0.1',
    )
    expect(signedIn.profile).toEqual({
      id: userId.toHexString(),
      email,
      role: 'manager',
    })
    expect(repository.findManager).toHaveBeenCalledWith(email)
    expect(repository.beginSession).toHaveBeenCalledWith(
      userId,
      createHash('sha256').update(signedIn.csrf).digest('hex'),
      createHash('sha256').update(signedIn.refresh).digest('hex'),
      expect.any(Date),
    )
    repository.getActiveManager.mockResolvedValue({
      manager: { _id: userId, emailNormalized: email },
    })
    await expect(service.me(signedIn.access)).resolves.toEqual(signedIn.profile)
    expect(repository.getActiveManager).toHaveBeenCalledWith(userId, sessionId)
    repository.getActiveManager.mockResolvedValue(null)
    await expect(service.me(signedIn.access)).rejects.toMatchObject({
      status: 401,
    })
  })

  it('rejects malformed access tokens', async () => {
    await expect(service.me('not-a-jwt')).rejects.toMatchObject({ status: 401 })
    expect(repository.getActiveManager).not.toHaveBeenCalled()
  })

  it('rotates a refresh credential and returns the manager profile', async () => {
    const expiresAt = new Date(Date.now() + 60_000)
    repository.useRefresh.mockResolvedValue({
      manager: { _id: userId, emailNormalized: email },
      auth: { _id: sessionId, expiresAt },
    })
    const result = await service.refresh('old-refresh', 'csrf-value')
    expect(result.profile).toEqual({
      id: userId.toHexString(),
      email,
      role: 'manager',
    })
    expect(result.expiresAt).toBe(expiresAt)
    expect(result.refresh).not.toBe('old-refresh')
    expect(repository.useRefresh).toHaveBeenCalledWith(
      createHash('sha256').update('old-refresh').digest('hex'),
      createHash('sha256').update('csrf-value').digest('hex'),
      createHash('sha256').update(result.refresh).digest('hex'),
    )
  })

  it('rejects invalid refresh credentials and sign-out credentials', async () => {
    repository.useRefresh.mockResolvedValue(null)
    await expect(service.refresh('refresh', 'csrf')).rejects.toMatchObject({
      status: 401,
    })
    await expect(service.logout('refresh', 'csrf')).rejects.toMatchObject({
      status: 401,
    })
    expect(repository.useRefresh).toHaveBeenCalledTimes(2)
  })
})
