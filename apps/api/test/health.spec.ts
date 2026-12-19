import 'reflect-metadata'
import type { NestExpressApplication } from '@nestjs/platform-express'
import request from 'supertest'
import { createApp } from '../src/app'
import { DatabaseService } from '../src/database/database.service'

describe('Health API', () => {
  let app: NestExpressApplication
  let ping: jest.SpiedFunction<DatabaseService['ping']>

  beforeAll(async () => {
    ;({ app } = await createApp({ quiet: true }))
    await app.init()
    ping = jest.spyOn(app.get(DatabaseService), 'ping')
  })
  beforeEach(() => {
    ping.mockReset()
  })
  afterAll(async () => app?.close())

  it('reports liveness without probing the database', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/health/live')
      .expect(200, { data: { status: 'ok' } })
      .expect('Cache-Control', 'no-store')
      .expect('X-Content-Type-Options', 'nosniff')
    expect(ping).not.toHaveBeenCalled()
  })

  it('checks the database before reporting readiness', async () => {
    ping.mockResolvedValueOnce(undefined)
    await request(app.getHttpServer())
      .get('/api/v1/health/ready')
      .expect(200, { data: { status: 'ok' } })
    expect(ping).toHaveBeenCalledTimes(1)
  })

  it('reports dependency failure without disclosing details', async () => {
    ping.mockRejectedValueOnce(new Error('private connection detail'))
    const response = await request(app.getHttpServer())
      .get('/api/v1/health/ready')
      .expect(503)
      .expect('Content-Type', /application\/problem\+json/)
      .expect('Cache-Control', 'no-store')
    expect(response.body).toEqual({
      type: 'about:blank',
      title: 'Service Unavailable',
      status: 503,
      detail: 'A required service is temporarily unavailable.',
      code: 'SERVICE_UNAVAILABLE',
      requestId: expect.stringMatching(/^[a-f0-9-]{36}$/),
    })
    expect(response.headers['x-request-id']).toBe(response.body.requestId)
  })

  it('requires API versioning', async () => {
    await request(app.getHttpServer()).get('/api/health/live').expect(404)
  })
})
