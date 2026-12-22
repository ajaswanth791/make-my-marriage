import { existsSync } from 'node:fs'
import { randomBytes } from 'node:crypto'

export const API_CONFIG = Symbol('API_CONFIG')

export interface ApiConfig {
  port: number
  host: string
  mongoUri: string
  logLevel: string
  swaggerEnabled: boolean
  authOrigins: ReadonlySet<string>
  authSecureCookies: boolean
  authSigningKey: Uint8Array
}

export function loadEnvironment(): ApiConfig {
  const env = process.env
  const mode = env.NODE_ENV ?? 'development'
  if (mode !== 'production' && mode !== 'test' && existsSync('.env')) {
    process.loadEnvFile('.env')
  }

  const port = Number(env.PORT ?? 3001)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535')
  }
  const localDatabase =
    mode === 'test' ? 'make_my_marriage_test' : 'make_my_marriage_local'
  const mongoUri =
    env.MONGODB_URI ??
    (mode === 'production'
      ? ''
      : 'mongodb://127.0.0.1:27017/' +
        localDatabase +
        '?replicaSet=rs0&directConnection=true')
  if (!/^mongodb(?:\+srv)?:\/\/\S+$/.test(mongoUri)) {
    throw new Error('MONGODB_URI must be a MongoDB connection URI')
  }
  const logLevel = env.LOG_LEVEL ?? (mode === 'test' ? 'silent' : 'info')
  if (
    !['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'].includes(
      logLevel,
    )
  ) {
    throw new Error('LOG_LEVEL is invalid')
  }
  const authOrigins = new Set(
    (
      env.AUTH_WEB_ORIGINS ??
      (mode === 'production'
        ? ''
        : 'http://127.0.0.1:3000,http://127.0.0.1:3002')
    )
      .split(',')
      .map((value) => {
        const origin = new URL(value.trim())
        const validScheme =
          origin.protocol === 'https:' ||
          (mode !== 'production' &&
            origin.protocol === 'http:' &&
            origin.hostname === '127.0.0.1')
        if (!validScheme || origin.origin !== value.trim()) {
          throw new Error('AUTH_WEB_ORIGINS must contain exact browser origins')
        }
        return origin.origin
      }),
  )
  const authSecureCookies = [...authOrigins].every((origin) =>
    origin.startsWith('https://'),
  )
  if (
    !authSecureCookies &&
    [...authOrigins].some((origin) => origin.startsWith('https://'))
  ) {
    throw new Error('Do not mix HTTPS and local HTTP authentication origins')
  }
  const signingKey = env.AUTH_SIGNING_KEY
  if (
    (mode === 'production' && !signingKey) ||
    (signingKey && !/^[a-fA-F0-9]{64}$/.test(signingKey))
  ) {
    throw new Error('AUTH_SIGNING_KEY must be a 32-byte key encoded as hex')
  }
  return {
    port,
    host: env.HOST ?? (mode === 'production' ? '0.0.0.0' : '127.0.0.1'),
    mongoUri,
    logLevel,
    swaggerEnabled:
      mode === 'development' && !env.VERCEL && env.SWAGGER_ENABLED !== 'false',
    authOrigins,
    authSecureCookies,
    authSigningKey: signingKey
      ? Buffer.from(signingKey, 'hex')
      : randomBytes(32),
  }
}
