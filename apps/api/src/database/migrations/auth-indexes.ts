import { createHash } from 'node:crypto'
import type { DatabaseService } from '../database.service'

export const authMigrationId = '001-manager-auth-indexes'

const indexes = [
  ['users', { emailNormalized: 1 }, { unique: true }],
  [
    'users',
    { platformRole: 1 },
    { unique: true, partialFilterExpression: { platformRole: 'manager' } },
  ],
  ['auth_sessions', { userId: 1, status: 1 }, {}],
  ['auth_sessions', { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  ['auth_tokens', { tokenHash: 1 }, { unique: true }],
  ['auth_tokens', { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  ['auth_login_limits', { expiresAt: 1 }, { expireAfterSeconds: 0 }],
] as const

export async function applyAuthIndexes(database: DatabaseService) {
  const { db } = await database.getConnection()
  const migrations = db.collection('schema_migrations')
  const checksum = createHash('sha256')
    .update(JSON.stringify(indexes))
    .digest('hex')
  await migrations.createIndex({ migrationId: 1 }, { unique: true })
  const recorded = await migrations.findOne({ migrationId: authMigrationId })
  if (recorded && recorded.checksum !== checksum)
    throw new Error('Auth migration checksum changed')
  for (const [collection, fields, options] of indexes) {
    await db.collection(collection).createIndex(fields, options)
  }
  await migrations.updateOne(
    { migrationId: authMigrationId, checksum },
    { $setOnInsert: { appliedAt: new Date() } },
    { upsert: true },
  )
}
