import { type ArgumentsHost, Catch, type ExceptionFilter } from '@nestjs/common'
import type { Request, Response } from 'express'
import { problemDetails } from '../exceptions/problem'

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp()
    const request = http.getRequest<Request>()
    const response = http.getResponse<Response>()
    const problem = problemDetails(exception, String(request.id ?? 'unknown'))
    if (problem.status >= 500) {
      request.log?.warn(
        { code: problem.code, status: problem.status },
        'Request failed',
      )
    }
    if (!response.headersSent) {
      response
        .status(problem.status)
        .type('application/problem+json')
        .json(problem)
    }
  }
}
