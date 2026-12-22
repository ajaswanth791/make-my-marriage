import 'reflect-metadata'
import { createInterface } from 'node:readline/promises'
import { createApp } from './app'
import { DatabaseService } from './database/database.service'
import { applyAuthIndexes } from './database/migrations/auth-indexes'
import { AuthRepository } from './modules/auth/auth.repository'
import { hashPassword } from './modules/auth/auth.service'
import { isEmail } from 'class-validator'

async function main() {
  const [command, rawEmail] = process.argv.slice(2)
  if (command !== 'migrate' && command !== 'create')
    throw new Error('Specify migrate or create')
  const { app } = await createApp({ quiet: true })
  try {
    const repository = app.get(AuthRepository)
    await app.init()
    if (command === 'migrate') {
      await applyAuthIndexes(app.get(DatabaseService))
      process.stdout.write('Auth indexes are ready.\n')
      return
    }
    if (!rawEmail || rawEmail.length > 254 || !isEmail(rawEmail))
      throw new Error('Valid email required')
    if (process.stdin.isTTY)
      throw new Error('Pass password on standard input using a hidden prompt')
    const input = createInterface({ input: process.stdin, crlfDelay: Infinity })
    try {
      for await (const password of input) {
        if (password.length < 12 || password.length > 128)
          throw new Error('Invalid password length')
        await repository.createManager(
          rawEmail.toLowerCase(),
          await hashPassword(password),
        )
        process.stdout.write('Manager account created.\n')
        return
      }
      throw new Error('Password required')
    } finally {
      input.close()
    }
  } finally {
    await app.close()
  }
}

main().catch(() => {
  process.stderr.write(
    'Manager command failed. Check the database, auth migration, email, password length (12–128) and whether a manager already exists.\n',
  )
  process.exitCode = 1
})
