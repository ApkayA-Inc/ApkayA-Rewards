import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response, CookieOptions } from 'express';
import { AuthenticatedUser, CurrentUser } from './current-user.decorator';
import { AuthService } from './auth.service';
import { EmailDto } from './dto/email.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { MfaLoginDto, MfaCodeDto } from './dto/mfa-code.dto';
import { DisableMfaDto } from './dto/disable-mfa.dto';
import { BeginMfaSetupDto } from './dto/begin-mfa-setup.dto';

const REFRESH_COOKIE = 'apkaya_refresh';
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  private cookieOptions(): CookieOptions {
    const prefix = this.config.get<string>('API_PREFIX', 'api/v1').replace(/^\/+|\/+$/g, '');
    return {
      httpOnly: true,
      secure: this.config.get<string>('NODE_ENV', 'development') === 'production',
      sameSite: this.config.get<string>('NODE_ENV', 'development') === 'production' ? 'none' : 'lax',
      path: `/${prefix}/auth`,
    };
  }

  private readRefreshCookie(request: Request): string | undefined {
    const header = request.headers.cookie;
    if (!header) return undefined;
    const prefix = `${REFRESH_COOKIE}=`;
    const item = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(prefix));
    if (!item) return undefined;
    try { return decodeURIComponent(item.slice(prefix.length)); }
    catch { return undefined; }
  }

  private setRefreshCookie(response: Response, token: string, expiresAt: Date) {
    response.cookie(REFRESH_COOKIE, token, {
      ...this.cookieOptions(),
      maxAge: Math.max(0, expiresAt.getTime() - Date.now()),
      expires: expiresAt,
    });
  }

  private clearRefreshCookie(response: Response) {
    response.clearCookie(REFRESH_COOKIE, this.cookieOptions());
  }

  private assertTrustedOrigin(request: Request) {
    const origin = request.get('origin');
    const configured = this.config.get<string>('WEB_ORIGIN', 'http://localhost:5173');
    const allowedOrigin = new URL(configured).origin;
    let normalizedOrigin = '';
    try { normalizedOrigin = origin ? new URL(origin).origin : ''; } catch { normalizedOrigin = ''; }
    if (!normalizedOrigin || normalizedOrigin !== allowedOrigin) {
      throw new ForbiddenException('This browser origin is not allowed to manage the session.');
    }
  }

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.login(dto, request.get('user-agent'));
    response.setHeader('Cache-Control', 'no-store');
    if ('mfaRequired' in result && result.mfaRequired) return result;
    const { refreshToken, refreshExpiresAt, ...publicResult } = result;
    this.setRefreshCookie(response, refreshToken, refreshExpiresAt);
    return publicResult;
  }

  @Post('mfa/verify-login')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async verifyMfaLogin(
    @Body() dto: MfaLoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const result = await this.auth.completeMfaLogin(dto.challenge, dto.code, request.get('user-agent'));
    const { refreshToken, refreshExpiresAt, ...publicResult } = result;
    this.setRefreshCookie(response, refreshToken, refreshExpiresAt);
    return publicResult;
  }

  @Post('mfa/setup')
  @UseGuards(AuthGuard('jwt'))
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  beginMfaSetup(@CurrentUser() user: AuthenticatedUser, @Body() dto: BeginMfaSetupDto) {
    return this.auth.beginMfaSetup(user.userId, user.email, dto.password);
  }

  @Post('mfa/confirm')
  @UseGuards(AuthGuard('jwt'))
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  confirmMfaSetup(@CurrentUser() user: AuthenticatedUser, @Body() dto: MfaCodeDto) {
    return this.auth.confirmMfaSetup(user.userId, dto.code);
  }

  @Post('mfa/step-up')
  @UseGuards(AuthGuard('jwt'))
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  verifyMfaStepUp(@CurrentUser() user: AuthenticatedUser, @Body() dto: DisableMfaDto) {
    return this.auth.verifyMfaStepUp(user.userId, user.sessionId, dto.password, dto.code);
  }

  @Post('mfa/recovery-codes/rotate')
  @UseGuards(AuthGuard('jwt'))
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  rotateMfaRecoveryCodes(@CurrentUser() user: AuthenticatedUser, @Body() dto: DisableMfaDto) {
    return this.auth.rotateMfaRecoveryCodes(user.userId, dto.password, dto.code);
  }

  @Post('mfa/disable')
  @UseGuards(AuthGuard('jwt'))
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  async disableMfa(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: DisableMfaDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const result = await this.auth.disableMfa(user.userId, dto.password, dto.code);
    this.clearRefreshCookie(response);
    return result;
  }

  @Post('refresh')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.assertTrustedOrigin(request);
    response.setHeader('Cache-Control', 'no-store');
    const result = await this.auth.refresh(this.readRefreshCookie(request), request.get('user-agent'));
    const { refreshToken, refreshExpiresAt, ...publicResult } = result;
    this.setRefreshCookie(response, refreshToken, refreshExpiresAt);
    return publicResult;
  }

  @Post('logout')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.assertTrustedOrigin(request);
    response.setHeader('Cache-Control', 'no-store');
    const result = await this.auth.logout(this.readRefreshCookie(request));
    this.clearRefreshCookie(response);
    return result;
  }

  @Post('logout-all')
  @UseGuards(AuthGuard('jwt'))
  async logoutAll(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const result = await this.auth.logoutAll(user.userId);
    this.clearRefreshCookie(response);
    return result;
  }

  @Get('sessions')
  @UseGuards(AuthGuard('jwt'))
  sessions(@CurrentUser() user: AuthenticatedUser, @Res({ passthrough: true }) response: Response) {
    response.setHeader('Cache-Control', 'no-store');
    return this.auth.listSessions(user.userId, user.sessionId);
  }

  @Delete('sessions/:sessionId')
  @UseGuards(AuthGuard('jwt'))
  async revokeSession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('sessionId') sessionId: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const result = await this.auth.revokeSession(user.userId, sessionId);
    if (sessionId === user.sessionId) this.clearRefreshCookie(response);
    return result;
  }

  @Post('verify-email')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.auth.verifyEmail(dto.token);
  }

  @Post('resend-verification')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  resendVerification(@Body() dto: EmailDto) {
    return this.auth.resendVerification(dto.email);
  }

  @Post('forgot-password')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  requestPasswordReset(@Body() dto: EmailDto) {
    return this.auth.requestPasswordReset(dto.email);
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto.token, dto.password);
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.auth.profile(user.userId);
  }
}
