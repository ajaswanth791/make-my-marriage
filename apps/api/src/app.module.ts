import { Global, Module } from '@nestjs/common'
import { API_CONFIG, loadEnvironment } from './config/environment'
import { HealthModule } from './modules/health/health.module'
import { AuthModule } from './modules/auth/auth.module'

@Global()
@Module({
  providers: [{ provide: API_CONFIG, useFactory: loadEnvironment }],
  exports: [API_CONFIG],
})
class EnvironmentModule {}

@Module({ imports: [EnvironmentModule, HealthModule, AuthModule] })
export class AppModule {}
