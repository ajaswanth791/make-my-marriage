import { expect, test } from '@playwright/test'

test('the web shell loads and forwards health requests to the API', async ({
  page,
}) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { level: 1, name: /Celebrate traditions/ }),
  ).toBeVisible()

  const response = await page.evaluate(async () => {
    const result = await fetch('/api/v1/health/ready')
    return {
      status: result.status,
      body: await result.json(),
      requestId: result.headers.get('X-Request-ID'),
    }
  })
  expect(response).toMatchObject({
    status: 200,
    body: { data: { status: 'ok' } },
    requestId: expect.stringMatching(/^[a-f0-9-]{36}$/),
  })
})
