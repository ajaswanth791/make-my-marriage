import { existsSync } from 'node:fs'

export const API_CONFIG = Symbol('API_CONFIG')

export interface ApiConfig {
  port: number
  host: string
  mongoUri: string
  logLevel: string
  swaggerEnabled: boolean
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
  return {
    port,
    host: env.HOST ?? (mode === 'production' ? '0.0.0.0' : '127.0.0.1'),
    mongoUri,
    logLevel,
    swaggerEnabled:
      mode === 'development' && !env.VERCEL && env.SWAGGER_ENABLED !== 'false',
  }
}
