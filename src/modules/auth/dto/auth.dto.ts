import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @Transform(({ value }: { value: string }) => value.toLowerCase().trim())
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Full name is required' })
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @MaxLength(100, { message: 'Name is too long' })
  @Matches(/^[a-zA-Z\s'-]+$/, {
    message: 'Name can only contain letters, spaces, hyphens, and apostrophes',
  })
  @Transform(({ value }: { value: string }) => value.trim())
  name: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(72, { message: 'Password is too long' })
  @Matches(/[A-Z]/, {
    message: 'Password must contain at least one uppercase letter',
  })
  @Matches(/[a-z]/, {
    message: 'Password must contain at least one lowercase letter',
  })
  @Matches(/[0-9]/, { message: 'Password must contain at least one number' })
  @Matches(/[!@#$%^&*]/, {
    message: 'Password must contain at least one special character (!@#$%^&*)',
  })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Please confirm your password' })
  @ValidateIf((o: { password: string }) => o.password !== undefined)
  confirmPassword: string;

  @IsOptional()
  @IsString()
  @MaxLength(15)
  @Matches(/^[\d+]+$/, { message: 'Invalid phone number format' })
  @Transform(({ value }: { value: string }) => value?.replace(/\D/g, ''))
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  referralCode?: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  password: string;
}

export class RequestOtpDto {
  @IsEmail()
  email: string;

  @IsIn(['verify', 'reset'])
  purpose: 'verify' | 'reset';
}

export class VerifyOtpDto {
  @IsEmail()
  email: string;

  @Length(6, 6)
  otp: string;
}

export class ForgotPasswordDto {
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  otp: string;

  @MinLength(6)
  newPassword: string;
}

export class SocialCallbackDto {
  @IsEmail()
  email: string;

  @IsString()
  providerId: string;

  @IsString()
  provider: string;

  @IsOptional()
  name?: string;

  @IsOptional()
  avatar?: string;
}
