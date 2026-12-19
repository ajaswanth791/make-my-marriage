import { defineConfig, devices } from '@playwright/test'

const webOrigin = 'http://127.0.0.1:3100'
const apiOrigin = 'http://127.0.0.1:3101'

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: Boolean(process.env.CI),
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
        MONGODB_URI:
          process.env.MONGODB_TEST_URI ??
          'mongodb://127.0.0.1:27017/make_my_marriage_test?replicaSet=rs0&directConnection=true',
      },
    },
    {
      command:
        'pnpm --filter @mmm/web exec next dev --webpack --hostname 127.0.0.1 --port 3100',
      url: webOrigin,
      env: { API_ORIGIN: apiOrigin },
      timeout: 120000,
    },
  ],
})
