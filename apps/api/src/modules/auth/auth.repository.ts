import { Injectable } from '@nestjs/common'
import { Types } from 'mongoose'
import { DatabaseService } from '../../database/database.service'
import { authMigrationId } from '../../database/migrations/auth-indexes'

interface Manager {
  _id: Types.ObjectId
  emailNormalized: string
  passwordHash: string
  platformRole: 'manager'
  status: 'active' | 'disabled'
  activeSessionId?: Types.ObjectId
}

interface AuthSession {
  _id: Types.ObjectId
  userId: Types.ObjectId
  status: 'active' | 'revoked'
  csrfHash: string
  revision?: number
  authTime: Date
  expiresAt: Date
  revokedAt?: Date
}

interface RefreshToken {
  _id: Types.ObjectId
  sessionId: Types.ObjectId
  tokenHash: string
  expiresAt: Date
  consumedAt?: Date
}

interface LoginLimit {
  _id: string
  count: number
  expiresAt: Date
}

@Injectable()
export class AuthRepository {
  constructor(private readonly database: DatabaseService) {}

  private async collections() {
    const { db, connection } = await this.database.getConnection()
    return {
      connection,
      users: db.collection<Manager>('users'),
      sessions: db.collection<AuthSession>('auth_sessions'),
      tokens: db.collection<RefreshToken>('auth_tokens'),
      attempts: db.collection<LoginLimit>('auth_login_limits'),
    }
  }

  async createManager(email: string, passwordHash: string) {
    const { db } = await this.database.getConnection()
    if (
      !(await db
        .collection('schema_migrations')
        .findOne({ migrationId: authMigrationId }))
    ) {
      throw new Error('Apply the auth migration first')
    }
    const { users } = await this.collections()
    await users.insertOne({
      _id: new Types.ObjectId(),
      emailNormalized: email,
      passwordHash,
      platformRole: 'manager',
      status: 'active',
    })
  }

  async findManager(email: string) {
    const { users } = await this.collections()
    return users.findOne({
      emailNormalized: email,
      platformRole: 'manager',
      status: 'active',
    })
  }

  async beginSession(
    userId: Types.ObjectId,
    csrfHash: string,
    refreshHash: string,
    expiresAt: Date,
  ) {
    const { connection, users, sessions, tokens } = await this.collections()
    const sessionId = new Types.ObjectId()
    const now = new Date()
    return connection.transaction(async (session) => {
      const manager = await users.findOneAndUpdate(
        { _id: userId, status: 'active', platformRole: 'manager' },
        { $set: { activeSessionId: sessionId } },
        { session, returnDocument: 'before' },
      )
      if (!manager) return null
      if (manager.activeSessionId) {
        await sessions.updateOne(
          { _id: manager.activeSessionId, userId, status: 'active' },
          { $set: { status: 'revoked', revokedAt: now } },
          { session },
        )
      }
      await sessions.insertOne(
        {
          _id: sessionId,
          userId,
          status: 'active',
          csrfHash,
          authTime: now,
          expiresAt,
        },
        { session },
      )
      await tokens.insertOne(
        {
          _id: new Types.ObjectId(),
          sessionId,
          tokenHash: refreshHash,
          expiresAt,
        },
        { session },
      )
      return sessionId
    })
  }

  async getActiveManager(userId: Types.ObjectId, sessionId: Types.ObjectId) {
    const { users, sessions } = await this.collections()
    const session = await sessions.findOne({
      _id: sessionId,
      userId,
      status: 'active',
      expiresAt: { $gt: new Date() },
    })
    if (!session) return null
    const manager = await users.findOne({
      _id: userId,
      activeSessionId: sessionId,
      platformRole: 'manager',
      status: 'active',
    })
    return manager ? { manager, session } : null
  }

  async useRefresh(tokenHash: string, csrfHash: string, nextHash?: string) {
    const { connection, users, sessions, tokens } = await this.collections()
    const now = new Date()
    return connection.transaction(async (transaction) => {
      const token = await tokens.findOne(
        { tokenHash, expiresAt: { $gt: now } },
        { session: transaction },
      )
      if (!token) return null
      const auth = await sessions.findOne(
        {
          _id: token.sessionId,
          csrfHash,
          status: 'active',
          expiresAt: { $gt: now },
        },
        { session: transaction },
      )
      if (!auth) return null
      const manager = await users.findOne(
        {
          _id: auth.userId,
          activeSessionId: auth._id,
          platformRole: 'manager',
          status: 'active',
        },
        { session: transaction },
      )
      if (!manager) return null
      if (token.consumedAt || !nextHash) {
        await sessions.updateOne(
          { _id: auth._id, status: 'active' },
          { $set: { status: 'revoked', revokedAt: now } },
          { session: transaction },
        )
        return token.consumedAt ? null : { manager, auth }
      }
      // Touch the session as well as the token so concurrent revocation conflicts.
      await sessions.updateOne(
        { _id: auth._id },
        { $inc: { revision: 1 } },
        { session: transaction },
      )
      await tokens.updateOne(
        { _id: token._id },
        { $set: { consumedAt: now } },
        { session: transaction },
      )
      await tokens.insertOne(
        {
          _id: new Types.ObjectId(),
          sessionId: auth._id,
          tokenHash: nextHash,
          expiresAt: auth.expiresAt,
        },
        { session: transaction },
      )
      return { manager, auth }
    })
  }

  async countAttempt(key: string, expiresAt: Date) {
    const { attempts } = await this.collections()
    const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt } }
    try {
      const doc = await attempts.findOneAndUpdate({ _id: key }, update, {
        upsert: true,
        returnDocument: 'after',
      })
      return doc?.count ?? Infinity
    } catch (error) {
      // Another request can insert the same counter during the first upsert.
      if (!(error instanceof Error && 'code' in error && error.code === 11000))
        throw error
      const doc = await attempts.findOneAndUpdate({ _id: key }, update, {
        returnDocument: 'after',
      })
      return doc?.count ?? Infinity
    }
  }

  async removeSuccessfulAttempt(keys: string[]) {
    const { attempts } = await this.collections()
    await attempts.updateMany(
      { _id: { $in: keys }, count: { $gt: 0 } },
      { $inc: { count: -1 } },
    )
  }
}
