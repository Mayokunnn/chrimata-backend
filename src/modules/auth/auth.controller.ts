/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Res,
  Version,
  Ip,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  RegisterDto,
  LoginDto,
  RequestOtpDto,
  VerifyOtpDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { SessionGuard } from 'src/common/guards/session.guards';

@Controller({ version: '1', path: 'auth' })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Req() req: FastifyRequest,
    @Ip() ipAddress: string,
  ) {
    const userAgent = req.headers['user-agent'] || 'unknown';

    const result = await this.authService.register(dto, ipAddress, userAgent);

    return result;
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Req() req: FastifyRequest,
    @Ip() ipAddress: string,
  ) {
    const userAgent = req.headers['user-agent'] || 'unknown';
    const response = await this.authService.login(
      dto,
      ipAddress,
      userAgent,
      req,
    );
    // req.session.user = response.user;
    return response;
  }

  @Post('logout')
  logout(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    return this.authService.logout(req, reply);
  }

  @UseGuards(SessionGuard)
  @Get('me')
  me(@Req() req: FastifyRequest) {
    return this.authService.me(req);
  }

  // GOOGLE
  @Get('google')
  google() {
    return { message: 'redirecting to google' };
  }

  @Get('google/callback')
  googleCallback(@Req() req: FastifyRequest, @Res() reply: FastifyReply) {
    // req.session.user = req.user;
    return reply.redirect('');
  }

  @Get('google/failure')
  googleFailure() {
    return { message: 'google login failed' };
  }

  // APPLE
  @Get('apple')
  apple() {
    return { message: 'redirecting to apple' };
  }

  @Get('apple/callback')
  appleCallback(@Req() req: FastifyRequest, @Res() reply: FastifyReply) {
    // req.session.user = req.user;
    return reply.redirect('https://yourfrontend.com/dashboard');
  }

  // OTP
  @Post('request-otp')
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.authService.requestOtp(dto);
  }

  @Post('verify-otp')
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto);
  }

  @Post('forgot-password')
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }
}
