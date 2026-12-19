import { BadRequestException, HttpException, HttpStatus } from '@nestjs/common'
import type { ValidationError } from 'class-validator'
import { STATUS_CODES } from 'node:http'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class ProblemDetails {
  @ApiProperty({ example: 'about:blank' })
  type!: string

  @ApiProperty()
  title!: string

  @ApiProperty()
  status!: number

  @ApiProperty()
  detail!: string

  @ApiProperty()
  code!: string

  @ApiProperty()
  requestId!: string

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: { type: 'array', items: { type: 'string' } },
  })
  errors?: Record<string, string[]>
}

const safeDetails: Record<number, readonly [string, string]> = {
  400: ['BAD_REQUEST', 'The request is invalid.'],
  401: ['UNAUTHENTICATED', 'Authentication is required.'],
  403: ['FORBIDDEN', 'This operation is forbidden.'],
  404: ['NOT_FOUND', 'The requested resource was not found.'],
  409: ['CONFLICT', 'The request conflicts with the current state.'],
  422: ['UNPROCESSABLE_CONTENT', 'The request could not be processed.'],
  429: ['TOO_MANY_REQUESTS', 'Too many requests. Try again later.'],
  503: [
    'SERVICE_UNAVAILABLE',
    'A required service is temporarily unavailable.',
  ],
}

function collectErrors(
  errors: ValidationError[],
  prefix = '',
): Record<string, string[]> {
  const fields: Record<string, string[]> = Object.create(null)
  for (const error of errors) {
    const key = prefix + error.property
    if (error.constraints) fields[key] = Object.keys(error.constraints)
    Object.assign(fields, collectErrors(error.children ?? [], key + '.'))
  }
  return fields
}

export class InvalidRequestException extends BadRequestException {
  constructor(readonly fields: Record<string, string[]>) {
    super()
  }
}

export function validationException(
  errors: ValidationError[],
): InvalidRequestException {
  return new InvalidRequestException(collectErrors(errors))
}

export function problemDetails(
  exception: unknown,
  requestId: string,
): ProblemDetails {
  const status =
    exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR
  const [code, detail] =
    safeDetails[status] ??
    (status >= 500
      ? ['INTERNAL_ERROR', 'An unexpected error occurred.']
      : ['REQUEST_FAILED', 'The request could not be completed.'])
  return {
    type: 'about:blank',
    title: STATUS_CODES[status] ?? 'Request failed',
    status,
    detail,
    code,
    requestId,
    ...(exception instanceof InvalidRequestException && {
      errors: exception.fields,
    }),
  }
}
