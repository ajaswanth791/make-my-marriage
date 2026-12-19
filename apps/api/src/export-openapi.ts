import 'reflect-metadata'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createApp, createOpenApi } from './app'

async function exportOpenApi(): Promise<void> {
  const { app } = await createApp({ quiet: true })
  try {
    await app.init()
    const path = resolve(
      __dirname,
      '../../../packages/api-contracts/openapi.json',
    )
    const openApi = JSON.stringify(createOpenApi(app), null, 2) + '\n'
    if (process.argv.includes('--check')) {
      if (openApi !== (await readFile(path, 'utf8'))) {
        throw new Error(
          'OpenAPI snapshot is stale. Run pnpm contracts:generate.',
        )
      }
    } else {
      await writeFile(path, openApi)
    }
  } finally {
    await app.close()
  }
}

exportOpenApi().catch(() => {
  process.stderr.write('OpenAPI export failed. Check the API configuration.\n')
  process.exitCode = 1
})
