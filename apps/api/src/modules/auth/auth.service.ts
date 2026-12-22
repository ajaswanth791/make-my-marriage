import {
  Inject,
  Injectable,
  HttpException,
  UnauthorizedException,
} from '@nestjs/common'
import { hash, verify, argon2id } from 'argon2'
import { createHash, createHmac, randomBytes } from 'node:crypto'
import { Types } from 'mongoose'
import { API_CONFIG, type ApiConfig } from '../../config/environment'
import type { LoginDto } from './auth.dto'
import { AuthRepository } from './auth.repository'

const accessLifetime = 15 * 60
const sessionLifetime = 7 * 24 * 60 * 60 * 1000
const loginWindow = 15 * 60 * 1000
const issuer = 'make-my-marriage'
const audience = 'make-my-marriage-web'
const objectId = /^[a-f0-9]{24}$/
export const opaqueToken = /^[A-Za-z0-9_-]{43}$/

const digest = (value: string) =>
  createHash('sha256').update(value).digest('hex')
const token = () => randomBytes(32).toString('base64url')

export function hashPassword(password: string) {
  return hash(password, {
    type: argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  })
}

function profile(manager: { _id: Types.ObjectId; emailNormalized: string }) {
  return {
    id: manager._id.toHexString(),
    email: manager.emailNormalized,
    role: 'manager' as const,
  }
}

@Injectable()
export class AuthService {
  private dummyHash?: Promise<string>

  constructor(
    private readonly repository: AuthRepository,
    @Inject(API_CONFIG) private readonly config: ApiConfig,
  ) {}

  private async sign(userId: Types.ObjectId, sessionId: Types.ObjectId) {
    const { SignJWT } = await import('jose')
    return new SignJWT({ sid: sessionId.toHexString() })
      .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setIssuer(issuer)
      .setAudience(audience)
      .setSubject(userId.toHexString())
      .setIssuedAt()
      .setExpirationTime(Math.floor(Date.now() / 1000) + accessLifetime)
      .sign(this.config.authSigningKey)
  }

  async login(input: LoginDto, ip: string) {
    const email = input.email.toLowerCase()
    const windowStart = Math.floor(Date.now() / loginWindow) * loginWindow
    const expires = new Date(windowStart + loginWindow)
    const rateKey = (scope: string, value: string) =>
      scope +
      ':' +
      windowStart +
      ':' +
      createHmac('sha256', this.config.authSigningKey)
        .update(value)
        .digest('hex')
    const ipKey = rateKey('ip', ip)
    const accountKey = rateKey('account', email)
    if (
      (await this.repository.countAttempt(ipKey, expires)) > 15 ||
      (await this.repository.countAttempt(accountKey, expires)) > 5
    ) {
      throw new HttpException('Too many attempts', 429)
    }
    const manager = await this.repository.findManager(email)
    this.dummyHash ??= hashPassword(token())
    const dummy = await this.dummyHash
    const valid = await verify(manager?.passwordHash ?? dummy, input.password)
    if (!valid || !manager) throw new UnauthorizedException()
    const refresh = token()
    const csrf = token()
    const expiresAt = new Date(Date.now() + sessionLifetime)
    const sessionId = await this.repository.beginSession(
      manager._id,
      digest(csrf),
      digest(refresh),
      expiresAt,
    )
    if (!sessionId) throw new UnauthorizedException()
    await this.repository.removeSuccessfulAttempt([ipKey, accountKey])
    return {
      access: await this.sign(manager._id, sessionId),
      refresh,
      csrf,
      expiresAt,
      profile: profile(manager),
    }
  }

  async me(access: string) {
    let ids: { sub?: string; sid?: unknown }
    try {
      const { jwtVerify } = await import('jose')
      ids = (
        await jwtVerify(access, this.config.authSigningKey, {
          algorithms: ['HS256'],
          issuer,
          audience,
          typ: 'JWT',
        })
      ).payload
    } catch {
      throw new UnauthorizedException()
    }
    if (
      !ids.sub ||
      !objectId.test(ids.sub) ||
      typeof ids.sid !== 'string' ||
      !objectId.test(ids.sid)
    ) {
      throw new UnauthorizedException()
    }
    const result = await this.repository.getActiveManager(
      new Types.ObjectId(ids.sub),
      new Types.ObjectId(ids.sid),
    )
    if (!result) throw new UnauthorizedException()
    return profile(result.manager)
  }

  async refresh(presented: string, csrf: string) {
    const refresh = token()
    const result = await this.repository.useRefresh(
      digest(presented),
      digest(csrf),
      digest(refresh),
    )
    if (!result) throw new UnauthorizedException()
    const { manager, auth } = result
    return {
      access: await this.sign(manager._id, auth._id),
      refresh,
      csrf,
      expiresAt: auth.expiresAt,
      profile: profile(manager),
    }
  }

  async logout(presented: string, csrf: string) {
    if (!(await this.repository.useRefresh(digest(presented), digest(csrf)))) {
      throw new UnauthorizedException()
    }
  }
}
