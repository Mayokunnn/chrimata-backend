/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, LoggerService } from '@nestjs/common';
import { Knex } from 'knex';
import { InjectConnection } from 'nest-knexjs';

@Injectable()
export class DatabaseLoggerService implements LoggerService {
  constructor(@InjectConnection() private readonly knex: Knex) {}

  public async insertLog(params: {
    userId?: string;
    action: string;
    ip?: string;
    userAgent?: string;
    meta?: any;
    isSuspicious?: boolean;
  }) {
    try {
      await this.knex('system_logs').insert({
        user_id: params.userId || null,
        action: params.action,
        ip_address: params.ip || null,
        user_agent: params.userAgent || null,
        meta: params.meta ? JSON.stringify(params.meta) : null,
        is_suspicious: params.isSuspicious || false,
      });
    } catch (error) {
      console.error('Failed to write to system_logs:', error);
    }
  }

  async log(message: string, context?: any) {
    await this.insertLog({ action: 'LOG', meta: { message, context } });
  }

  async error(message: string, trace?: string, context?: any) {
    await this.insertLog({
      action: 'ERROR',
      meta: { message, trace, context },
      isSuspicious: true,
    });
  }

  async warn(message: string, context?: any) {
    await this.insertLog({ action: 'WARN', meta: { message, context } });
  }

  // Custom methods
  async login(userId: string, ip: string, userAgent: string, success: boolean) {
    await this.insertLog({
      userId,
      action: success ? 'LOGIN_SUCCESS' : 'LOGIN_FAILED',
      ip,
      userAgent,
      isSuspicious: !success,
    });
  }

  async tradeAction(
    userId: string,
    action: string,
    tradeId: string,
    meta?: any,
  ) {
    await this.insertLog({
      userId,
      action,
      meta: { trade_id: tradeId, ...meta },
    });
  }

  async depositWebhook(provider: string, reference: string, status: string) {
    await this.insertLog({
      action: 'DEPOSIT_WEBHOOK',
      meta: { provider, reference, status },
      isSuspicious: status === 'failed',
    });
  }
}
