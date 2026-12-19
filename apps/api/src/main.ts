import 'reflect-metadata'
import { createApp } from './app'

async function bootstrap(): Promise<void> {
  const { app, config, logger } = await createApp()
  app.enableShutdownHooks()
  await app.listen(config.port, config.host)
  logger.info({ port: config.port }, 'API listening')
}

bootstrap().catch(() => {
  process.stderr.write(
    'API startup failed. Check environment configuration and port availability.\n',
  )
  process.exitCode = 1
})
