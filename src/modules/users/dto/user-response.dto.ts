/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// user-response.dto.ts
import { Expose, Transform } from 'class-transformer';

export class UserResponseDto {
  @Expose()
  @Transform(({ obj }) => obj.id)
  id: string;

  @Expose()
  @Transform(({ obj }) => obj.name?.trim() || null)
  name: string | null;

  @Expose()
  @Transform(({ obj }) => obj.email)
  email: string;

  @Expose()
  @Transform(({ obj }) => obj.phone?.trim() || null)
  phone: string | null;

  @Expose()
  @Transform(({ obj }) => !!obj.phone_verified)
  phoneVerified: boolean;

  @Expose()
  @Transform(({ obj }) => !!obj.email_verified)
  emailVerified: boolean;

  @Expose()
  @Transform(({ obj }) => !!obj.kyc_verified)
  kycVerified: boolean;

  @Expose()
  @Transform(({ obj }) => obj.kyc_level)
  kycLevel: string;

  @Expose()
  @Transform(({ obj }) => obj.is_merchant)
  isMerchant: boolean;

  @Expose()
  @Transform(({ obj }) => obj.referral_code)
  referralCode: string;

  @Expose()
  @Transform(({ obj }) => obj.role)
  role: string;

  @Expose()
  @Transform(({ obj }) => !!obj.two_fa_enabled) // ← THIS WAS MISSING!
  twoFactorEnabled: boolean;

  @Expose()
  @Transform(({ obj }) => obj.created_at)
  createdAt: Date;

  @Expose()
  @Transform(({ obj }) => obj.last_login_at || null)
  lastLoginAt: Date | null;

  @Expose()
  @Transform(({ obj }) => ({
    completedTrades: obj.completed_trades ?? 0,
    disputedTrades: obj.disputed_trades ?? 0,
    totalTradeVolumeNGN: Number(obj.total_trade_volume_ngn ?? 0),
    totalTradeVolumeUSD: Number(obj.total_trade_volume_usd ?? 0),
  }))
  stats: {
    completedTrades: number;
    disputedTrades: number;
    totalTradeVolumeNGN: number;
    totalTradeVolumeUSD: number;
  };
}
