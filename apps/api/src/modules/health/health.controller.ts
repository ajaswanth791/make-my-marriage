import {
  Controller,
  Get,
  Header,
  ServiceUnavailableException,
} from '@nestjs/common'
import {
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { ProblemDetails } from '../../common/exceptions/problem'
import { DatabaseService } from '../../database/database.service'

class HealthStatus {
  @ApiProperty({ enum: ['ok'] })
  status!: 'ok'
}

class HealthResponse {
  @ApiProperty({ type: HealthStatus })
  data!: HealthStatus
}

@ApiTags('health')
@Controller({ path: 'health', version: '1' })
export class HealthController {
  constructor(private readonly database: DatabaseService) {}

  @Get('live')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ operationId: 'getLiveness' })
  @ApiOkResponse({ type: HealthResponse })
  live(): HealthStatus {
    return { status: 'ok' }
  }

  @Get('ready')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ operationId: 'getReadiness' })
  @ApiOkResponse({ type: HealthResponse })
  @ApiResponse({
    status: 503,
    description: 'A required dependency is unavailable',
    content: {
      'application/problem+json': {
        schema: { $ref: '#/components/schemas/ProblemDetails' },
      },
    },
  })
  async ready(): Promise<HealthStatus> {
    try {
      await this.database.ping()
      return { status: 'ok' }
    } catch {
      throw new ServiceUnavailableException()
    }
  }
}

export const healthOpenApiModels = [ProblemDetails]
