import { Exclude, Expose } from 'class-transformer';

export type UserRole = 'user' | 'merchant' | 'support' | 'admin';
export type KycLevel = 'unverified' | 'tier_1' | 'tier_2' | 'tier_3';

export class User {
  // Primary
  id: string;

  // Personal
  name: string;
  email: string;
  phone: string | null;
  username: string | null;

  // Role & access
  role: UserRole;

  // Security
  @Exclude({ toPlainOnly: true })
  password_hash!: string;

  failed_login_attempts: number;
  account_locked_until: Date | null;

  two_fa_enabled: boolean;

  // Verification
  is_active: boolean;
  email_verified: boolean;
  email_verified_at: Date | null;
  phone_verified: boolean;
  phone_verified_at: Date | null;

  // Referral system
  referral_code: string;
  referred_by: string | null; // UUID of referrer

  // KYC & Compliance
  kyc_verified: boolean;
  kyc_verified_at: Date | null;
  kyc_level: KycLevel;

  // Merchant & trading
  is_merchant: boolean;
  total_trade_volume_ngn: string; // stored as decimal → string in JS for precision
  total_trade_volume_usd: string;
  completed_trades: number;
  disputed_trades: number;

  // Timestamps
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
  last_login_at: Date | null;
  last_login_ip: string | null;

  @Expose()
  get hasCompletedKyc(): boolean {
    return this.kyc_verified && this.kyc_level !== 'unverified';
  }

  @Expose()
  get isLocked(): boolean {
    return this.account_locked_until
      ? this.account_locked_until > new Date()
      : false;
  }

  @Expose()
  get displayName(): string {
    return this.name || this.username || this.phone || this.email.split('@')[0];
  }

  @Expose()
  get canTrade(): boolean {
    return (
      this.is_active &&
      !this.isLocked &&
      this.email_verified &&
      this.phone_verified &&
      this.hasCompletedKyc
    );
  }

  // Hide sensitive fields when serializing (e.g., toJSON, API responses)
  @Exclude({ toPlainOnly: true })
  declare two_fa_secret: string | null;

  @Exclude({ toPlainOnly: true })
  declare two_fa_backup_codes: string[] | null;

  @Exclude({ toPlainOnly: true })
  declare device_fingerprint: string | null;

  constructor(partial: Partial<User>) {
    Object.assign(this, partial);
  }
}
