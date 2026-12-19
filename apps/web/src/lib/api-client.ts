import type { components, paths } from '@mmm/api-contracts'

type HealthPath = '/api/v1/health/live' | '/api/v1/health/ready'
type HealthResponse =
  paths[HealthPath]['get']['responses'][200]['content']['application/json']
type Problem = components['schemas']['ProblemDetails']

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly problem?: Problem,
  ) {
    super(problem?.title ?? 'API request failed')
    this.name = 'ApiError'
  }
}

export async function fetchHealth(
  path: HealthPath,
  signal?: AbortSignal,
): Promise<HealthResponse> {
  const response = await fetch(path, {
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { Accept: 'application/json, application/problem+json' },
    signal,
  })
  if (!response.ok) {
    const mediaType = response.headers
      .get('content-type')
      ?.split(';')[0]
      ?.trim()
    const problem =
      mediaType === 'application/problem+json'
        ? ((await response.json().catch(() => undefined)) as
            Problem | undefined)
        : undefined
    throw new ApiError(response.status, problem)
  }
  return response.json() as Promise<HealthResponse>
}
