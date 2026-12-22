import { defineConfig, devices } from '@playwright/test'
import { randomUUID } from 'node:crypto'

const webOrigin = 'http://127.0.0.1:3100'
const apiOrigin = 'http://127.0.0.1:3101'
const testDatabase = 'make_my_marriage_e2e_' + randomUUID().replaceAll('-', '')
const localMongoUri =
  'mongodb://127.0.0.1:27017/' +
  testDatabase +
  '?replicaSet=rs0&directConnection=true'
const testMongoUri = process.env.MONGODB_TEST_URI ?? localMongoUri
const parsedTestUri = new URL(testMongoUri)
const fixedTestDb = process.env.MMM_E2E_FIXED_TEST_DB
const databaseName = parsedTestUri.pathname.slice(1)
const disposableDatabase = /^make_my_marriage_e2e_[a-f0-9]{32}$/.test(
  databaseName,
)
const dedicatedTestDatabase =
  Boolean(process.env.MONGODB_TEST_URI) &&
  Boolean(fixedTestDb) &&
  databaseName === fixedTestDb &&
  /test|e2e/i.test(databaseName)
if (
  !['mongodb:', 'mongodb+srv:'].includes(parsedTestUri.protocol) ||
  (!disposableDatabase && !dedicatedTestDatabase)
) {
  throw new Error('Browser tests require an isolated e2e database URI')
}
process.env.MMM_E2E_AUTH_MONGO_URI = testMongoUri
process.env.MMM_E2E_AUTH_FIXED_DB = dedicatedTestDatabase ? databaseName : ''

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: Boolean(process.env.CI),
  expect: { timeout: 15_000 },
  workers: 1,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: webOrigin,
    trace: 'retain-on-failure',
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    },
  },
  webServer: [
    {
      command:
        'pnpm --filter @mmm/api exec node --require ts-node/register src/main.ts',
      url: apiOrigin + '/api/v1/health/live',
      env: {
        NODE_ENV: 'test',
        PORT: '3101',
        HOST: '127.0.0.1',
        MONGODB_URI: testMongoUri,
        AUTH_WEB_ORIGINS: webOrigin,
      },
    },
    {
      command:
        'pnpm --filter @mmm/web exec next dev --webpack --hostname 127.0.0.1 --port 3100',
      url: webOrigin,
      env: { API_ORIGIN: apiOrigin, MMM_E2E: '1' },
      timeout: 120000,
    },
  ],
})
