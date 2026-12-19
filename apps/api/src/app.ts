import { ValidationPipe, VersioningType } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import helmet from 'helmet'
import { randomUUID } from 'node:crypto'
import pino from 'pino'
import { pinoHttp } from 'pino-http'
import { AppModule } from './app.module'
import { validationException } from './common/exceptions/problem'
import { ProblemDetailsFilter } from './common/filters/problem-details.filter'
import { DataEnvelopeInterceptor } from './common/interceptors/data-envelope.interceptor'
import { API_CONFIG, type ApiConfig } from './config/environment'
import { healthOpenApiModels } from './modules/health/health.controller'

export function createOpenApi(app: NestExpressApplication) {
  const metadata = new DocumentBuilder()
    .setTitle('Make My Marriage API')
    .setVersion('1')
    .build()
  return SwaggerModule.createDocument(app, metadata, {
    extraModels: healthOpenApiModels,
  })
}

export async function createApp({ quiet = false } = {}) {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: false,
    abortOnError: false,
  })
  const config = app.get<ApiConfig>(API_CONFIG)
  const logger = pino({ level: quiet ? 'silent' : config.logLevel })

  app.disable('x-powered-by')
  app.use(
    pinoHttp({
      logger,
      genReqId: (_request, response) => {
        const id = randomUUID()
        response.setHeader('X-Request-ID', id)
        return id
      },
      serializers: {
        req: (request) => ({ id: request.id, method: request.method }),
        res: (response) => ({ statusCode: response.statusCode }),
        err: () => ({ message: 'Request failed' }),
      },
    }),
  )
  // Development Swagger serves inline UI scripts. Deployed Swagger is disabled.
  app.use(helmet(config.swaggerEnabled ? { contentSecurityPolicy: false } : {}))
  app.setGlobalPrefix('api')
  app.enableVersioning({ type: VersioningType.URI })
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: validationException,
    }),
  )
  app.useGlobalFilters(new ProblemDetailsFilter())
  app.useGlobalInterceptors(new DataEnvelopeInterceptor())
  if (config.swaggerEnabled && !quiet) {
    SwaggerModule.setup('api/docs', app, () => createOpenApi(app))
  }

  return { app, config, logger }
}
