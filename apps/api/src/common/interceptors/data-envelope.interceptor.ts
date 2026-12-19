import {
  type CallHandler,
  type ExecutionContext,
  HttpStatus,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common'
import type { Response } from 'express'
import { map } from 'rxjs'

@Injectable()
export class DataEnvelopeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const response = context.switchToHttp().getResponse<Response>()
    return next
      .handle()
      .pipe(
        map((data: unknown) =>
          response.statusCode === HttpStatus.NO_CONTENT ? undefined : { data },
        ),
      )
  }
}
