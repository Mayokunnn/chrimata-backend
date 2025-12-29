/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/require-await */
import {
  Injectable,
  BadRequestException,
  ConflictException,
  UnauthorizedException,
  InternalServerErrorException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { UsersRepository } from '../users/users.repository';
import {
  RegisterDto,
  LoginDto,
  RequestOtpDto,
  VerifyOtpDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { DatabaseLoggerService } from 'src/common/logger/databse-logger.service';
import { SessionService } from '../session/session.service';
import { FastifyReply, FastifyRequest } from 'fastify';
import { plainToInstance } from 'class-transformer';
import { UserResponseDto } from '../users/dto/user-response.dto';

@Injectable()
export class AuthService {
  private readonly SALT_ROUNDS = 12;
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly dbLogger: DatabaseLoggerService,
    private readonly userRepository: UsersRepository,
    private readonly sessionService: SessionService,
  ) {}

  async register(dto: RegisterDto, ipAddress: string, userAgent: string) {
    const { name, email, phone, password, confirmPassword, referralCode } = dto;

    if (password !== confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    if (password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check duplicates using your clean repo
    const [emailExists, phoneExists] = await Promise.all([
      this.userRepository.emailExists(normalizedEmail),
      phone ? this.userRepository.phoneExists(phone) : false,
    ]);

    if (emailExists) {
      throw new ForbiddenException('Email already in use');
    }
    if (phoneExists) {
      throw new ForbiddenException('Phone number already in use');
    }

    const passwordHash = await bcrypt.hash(password, this.SALT_ROUNDS);
    const userReferralCode = this.generateReferralCode();

    try {
      const user = await this.userRepository.createUser({
        name: name.trim(),
        email: normalizedEmail,
        phone: phone?.trim() || null,
        password_hash: passwordHash,
        referral_code: userReferralCode,
        referred_by: referralCode || null,
      });

      await this.dbLogger.insertLog({
        userId: user.id,
        action: 'USER_REGISTERED',
        ip: ipAddress,
        userAgent,
        meta: {
          email: normalizedEmail,
          phone,
          usedReferral: !!referralCode,
        },
      });

      return {
        message: 'User registered successfully',
        data: {
          userId: user.id,
          email: user.email,
          name: user.name,
          referralCode: user.referral_code,
        },
      };
    } catch (error: any) {
      await this.dbLogger.insertLog({
        action: 'REGISTER_FAILED',
        ip: ipAddress,
        userAgent,
        meta: {
          email: normalizedEmail,
          error: error instanceof Error ? error.message : 'Unknown',
        },
        isSuspicious: true,
      });

      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Registration failed. Please try again.',
      );
    }
  }

  async login(
    dto: LoginDto,
    ipAddress: string,
    userAgent: string,
    req: FastifyRequest,
  ) {
    const { email, password } = dto;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await this.userRepository.findByEmail(normalizedEmail);

    if (!user || !user.is_active) {
      await this.dbLogger.insertLog({
        action: 'LOGIN_FAILED',
        ip: ipAddress,
        userAgent,
        meta: { email: normalizedEmail, reason: 'User not found or inactive' },
        isSuspicious: true,
      });
      throw new UnauthorizedException(
        'Invalid credentials: User is not active',
      );
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      await this.dbLogger.insertLog({
        userId: user.id,
        action: 'LOGIN_FAILED',
        ip: ipAddress,
        userAgent,
        meta: { reason: 'Invalid password' },
        isSuspicious: true,
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.userRepository.updateUser(user.id, {
      last_login_at: new Date(),
      last_login_ip: ipAddress,
    });

    this.sessionService.setUser(req, {
      id: user.id,
      email: user.email,
      kycVerified: user.kyc_verified,
    });

    await this.dbLogger.insertLog({
      userId: user.id,
      action: 'LOGIN_SUCCESS',
      ip: ipAddress,
      userAgent,
      meta: { method: 'password' },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        kycVerified: user.kyc_verified,
        phoneVerified: user.phone_verified,
      },
    };
  }

  private generateReferralCode(): string {
    return uuidv4().slice(0, 8).toUpperCase();
  }

  async logout(req: FastifyRequest, reply: FastifyReply) {
    this.sessionService.destroy(req);
    reply.clearCookie(
      process.env.SESSION_NAME || 'chrimata_session', // must match cookieName in bootstrap
      {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      },
    );
    return { message: 'Logged out successfully' };
  }

  async me(req: FastifyRequest) {
    const sessionUser = req.session.get('user');
    if (!sessionUser?.id) throw new UnauthorizedException();

    const user = await this.userRepository.findById(sessionUser.id);
    if (!user || !user.is_active) {
      req.session.delete();
      throw new UnauthorizedException();
    }

    return {
      user: plainToInstance(UserResponseDto, user, {
        excludeExtraneousValues: true,
      }),
    };
  }

  async requestOtp(dto: RequestOtpDto) {
    return { message: 'OTP sent (implement SMS/email)' };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    return { message: 'OTP verified' };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    return { message: 'Password reset OTP sent' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    return { message: 'Password reset successful' };
  }
}
