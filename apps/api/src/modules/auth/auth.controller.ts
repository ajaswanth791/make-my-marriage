import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Inject,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common'
import {
  ApiNoContentResponse,
  ApiHeader,
  ApiOkResponse,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger'
import type { Request, Response } from 'express'
import { ProblemDetails } from '../../common/exceptions/problem'
import { API_CONFIG, type ApiConfig } from '../../config/environment'
import { LoginDto, ManagerProfileEnvelope } from './auth.dto'
import { AuthService, opaqueToken } from './auth.service'

const accessPath = '/'
const refreshPath = '/api/v1/auth'
const problemResponse = (status: number, description: string) =>
  ApiResponse({
    status,
    description,
    content: {
      'application/problem+json': {
        schema: { $ref: getSchemaPath(ProblemDetails) },
      },
    },
  })

function readCookie(request: Request, name: string) {
  const matches = request.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .filter((part) => part.startsWith(name + '='))
  return matches?.length === 1 ? (matches[0]?.slice(name.length + 1) ?? '') : ''
}

@Controller({ version: '1' })
@ApiTags('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(API_CONFIG) private readonly config: ApiConfig,
  ) {}

  private get cookies() {
    const secure = this.config.authSecureCookies
    return {
      access: secure ? '__Host-mmm-access' : 'mmm-access',
      refresh: secure ? '__Secure-mmm-refresh' : 'mmm-refresh',
      csrf: secure ? '__Host-mmm-csrf' : 'mmm-csrf',
    }
  }

  private privateResponse(response: Response) {
    response.setHeader('Cache-Control', 'no-store, private')
  }

  private checkBrowser(request: Request) {
    const origin = request.get('origin')
    if (
      !origin ||
      !this.config.authOrigins.has(origin) ||
      request.get('x-mmm-request') !== '1'
    ) {
      throw new ForbiddenException()
    }
  }

  private refreshCredentials(request: Request) {
    const csrf = request.get('x-csrf-token') ?? ''
    if (
      !opaqueToken.test(csrf) ||
      csrf !== readCookie(request, this.cookies.csrf)
    ) {
      throw new ForbiddenException()
    }
    const refresh = readCookie(request, this.cookies.refresh)
    if (!opaqueToken.test(refresh)) throw new UnauthorizedException()
    return { csrf, refresh }
  }

  private setCookies(
    response: Response,
    session: Awaited<ReturnType<AuthService['login']>>,
  ) {
    const options = {
      secure: this.config.authSecureCookies,
      sameSite: 'lax' as const,
    }
    response.cookie(this.cookies.access, session.access, {
      ...options,
      path: accessPath,
      httpOnly: true,
      maxAge: 15 * 60 * 1000,
    })
    response.cookie(this.cookies.refresh, session.refresh, {
      ...options,
      path: refreshPath,
      httpOnly: true,
      expires: session.expiresAt,
    })
    response.cookie(this.cookies.csrf, session.csrf, {
      ...options,
      path: accessPath,
      expires: session.expiresAt,
    })
  }

  @Post('auth/login')
  @HttpCode(200)
  @ApiOkResponse({ type: ManagerProfileEnvelope })
  @ApiHeader({ name: 'X-MMM-Request', required: true, schema: { enum: ['1'] } })
  @problemResponse(400, 'Invalid sign-in input')
  @problemResponse(401, 'Invalid credentials')
  @problemResponse(403, 'Rejected browser request')
  @problemResponse(429, 'Sign-in attempt limit reached')
  async login(
    @Body() body: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.privateResponse(response)
    this.checkBrowser(request)
    const result = await this.auth.login(body, request.ip ?? 'unknown')
    this.setCookies(response, result)
    return result.profile
  }

  @Post('auth/refresh')
  @HttpCode(200)
  @ApiOkResponse({ type: ManagerProfileEnvelope })
  @ApiHeader({ name: 'X-MMM-Request', required: true, schema: { enum: ['1'] } })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @problemResponse(401, 'Invalid or expired session')
  @problemResponse(403, 'Rejected browser request or CSRF token')
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.privateResponse(response)
    this.checkBrowser(request)
    const { refresh, csrf } = this.refreshCredentials(request)
    const result = await this.auth.refresh(refresh, csrf)
    this.setCookies(response, result)
    return result.profile
  }

  @Post('auth/logout')
  @HttpCode(204)
  @ApiNoContentResponse()
  @ApiHeader({ name: 'X-MMM-Request', required: true, schema: { enum: ['1'] } })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @problemResponse(403, 'Rejected browser request or CSRF token')
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.privateResponse(response)
    this.checkBrowser(request)
    try {
      const { refresh, csrf } = this.refreshCredentials(request)
      await this.auth.logout(refresh, csrf)
    } catch (error) {
      if (!(error instanceof UnauthorizedException)) throw error
    }
    const options = {
      secure: this.config.authSecureCookies,
      sameSite: 'lax' as const,
    }
    response.clearCookie(this.cookies.access, {
      ...options,
      path: accessPath,
      httpOnly: true,
    })
    response.clearCookie(this.cookies.refresh, {
      ...options,
      path: refreshPath,
      httpOnly: true,
    })
    response.clearCookie(this.cookies.csrf, { ...options, path: accessPath })
  }

  @Get('users/me')
  @ApiOkResponse({ type: ManagerProfileEnvelope })
  @problemResponse(401, 'Invalid or expired session')
  me(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    this.privateResponse(response)
    return this.auth.me(readCookie(request, this.cookies.access))
  }
}
