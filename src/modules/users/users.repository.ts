/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable, Logger } from '@nestjs/common';
import { Knex } from 'knex';
import { InjectConnection } from 'nest-knexjs';
import { User, UserRole, KycLevel } from './entities/user.entity';

interface CreateUserData {
  name: string;
  email: string;
  phone?: string | null;
  password_hash: string;
  username?: string | null;
  referred_by?: string | null;
  referral_code?: string;
}

interface UpdateUserData {
  full_name?: string;
  phone?: string | null;
  username?: string | null;
  role?: UserRole;
  is_active?: boolean;
  kyc_verified?: boolean;
  kyc_level?: KycLevel;
  is_merchant?: boolean;
  phone_verified?: boolean;
  email_verified?: boolean;
  last_login_at?: Date;
  last_login_ip?: string;
}

@Injectable()
export class UsersRepository {
  private readonly logger = new Logger(UsersRepository.name);
  private readonly table = 'users';

  constructor(@InjectConnection() private readonly knex: Knex) {}

  private mapToEntity(row: any): User {
    if (!row) return null as any;

    return new User({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone ?? null,
      username: row.username ?? null,
      role: row.role as UserRole,
      password_hash: row.password_hash,
      device_fingerprint: row.device_fingerprint ?? null,
      failed_login_attempts: row.failed_login_attempts,
      account_locked_until: row.account_locked_until,
      two_fa_enabled: row.two_fa_enabled,
      two_fa_secret: row.two_fa_secret ?? null,
      two_fa_backup_codes: row.two_fa_backup_codes ?? null,
      is_active: row.is_active,
      email_verified: row.email_verified,
      email_verified_at: row.email_verified_at,
      phone_verified: row.phone_verified,
      phone_verified_at: row.phone_verified_at ?? null,
      referral_code: row.referral_code,
      referred_by: row.referred_by ?? null,
      kyc_verified: row.kyc_verified,
      kyc_verified_at: row.kyc_verified_at,
      kyc_level: row.kyc_level as KycLevel,
      is_merchant: row.is_merchant,
      total_trade_volume_ngn: row.total_trade_volume_ngn,
      total_trade_volume_usd: row.total_trade_volume_usd,
      completed_trades: row.completed_trades,
      disputed_trades: row.disputed_trades ?? 0,
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
      last_login_at: row.last_login_at,
      last_login_ip: row.last_login_ip,
    });
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.knex(this.table)
      .where({ id, deleted_at: null })
      .first();
    return this.mapToEntity(row);
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.knex(this.table)
      .whereRaw('LOWER(email) = ?', [email.toLowerCase()])
      .where({ deleted_at: null })
      .first();
    return this.mapToEntity(row);
  }

  async findByPhone(phone: string): Promise<User | null> {
    const row = await this.knex(this.table)
      .where({ phone, deleted_at: null })
      .first();
    return this.mapToEntity(row);
  }

  async findByReferralCode(code: string): Promise<User | null> {
    const row = await this.knex(this.table)
      .where({ referral_code: code, deleted_at: null })
      .first();
    return this.mapToEntity(row);
  }

  async createUser(data: CreateUserData): Promise<User> {
    try {
      const [row] = await this.knex(this.table)
        .insert({
          ...data,
          phone: data.phone || null,
          username: data.username || null,
          referred_by: data.referred_by || null,
        })
        .returning('*');

      this.logger.log(`User created → ${row.id} (${row.email})`);
      return this.mapToEntity(row)!;
    } catch (error: any) {
      this.logger.error('User creation failed', error.stack);
      throw error;
    }
  }

  async updateUser(id: string, data: UpdateUserData): Promise<User | null> {
    try {
      const [row] = await this.knex(this.table)
        .where({ id, deleted_at: null })
        .update(
          {
            ...data,
            updated_at: this.knex.fn.now(),
          },
          '*',
        );

      if (!row) {
        this.logger.warn(`User ${id} not found or soft-deleted`);
        return null;
      }

      this.logger.log(`User ${id} updated`);
      return this.mapToEntity(row);
    } catch (error: any) {
      this.logger.error(`Failed to update user ${id}`, error.stack);
      throw error;
    }
  }

  async softDeleteUser(id: string): Promise<boolean> {
    const affected = await this.knex(this.table)
      .where({ id, deleted_at: null })
      .update({
        deleted_at: this.knex.fn.now(),
        is_active: false,
      });

    if (affected > 0) {
      this.logger.log(`User ${id} soft-deleted`);
    }
    return affected > 0;
  }

  async emailExists(email: string, excludeUserId?: string): Promise<boolean> {
    const query = this.knex(this.table)
      .whereRaw('LOWER(email) = ?', [email.toLowerCase()])
      .where({ deleted_at: null });

    if (excludeUserId) query.whereNot({ id: excludeUserId });

    return !!(await query.first());
  }

  async phoneExists(phone: string, excludeUserId?: string): Promise<boolean> {
    const query = this.knex(this.table).where({ phone, deleted_at: null });
    if (excludeUserId) query.whereNot({ id: excludeUserId });
    return !!(await query.first());
  }
}
