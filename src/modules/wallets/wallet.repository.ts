/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
// src/wallets/wallets.repository.ts

import { Injectable, Logger } from '@nestjs/common';
import { Knex } from 'knex';
import { InjectConnection } from 'nest-knexjs';
import { Wallet, Currency } from './entities/wallet.entity';

@Injectable()
export class WalletsRepository {
  private readonly logger = new Logger(WalletsRepository.name);
  private readonly table = 'wallets';

  constructor(@InjectConnection() private readonly knex: Knex) {}

  private toEntity(row: any): Wallet {
    if (!row) return null as any;
    return new Wallet({
      ...row,
      balance: row.balance.toString(),
      locked_balance: row.locked_balance.toString(),
    });
  }

  // Helper to safely add/subtract decimal strings
  private async updateBalance(
    userId: string,
    currency: Currency,
    amount: string | number,
    column: 'balance' | 'locked_balance',
    operation: 'add' | 'subtract',
    condition?: string,
  ): Promise<Wallet> {
    const amountStr = amount.toString();
    const operator = operation === 'add' ? '+' : '-';

    const whereClause = condition ? `AND (${condition})` : '';

    const query = `
      UPDATE ${this.table}
      SET 
        ${column} = (${column}::numeric ${operator} ?)::decimal,
        updated_at = NOW()
      WHERE user_id = ? 
        AND currency = ?
        ${whereClause}
      RETURNING *
    `;

    const [row] = await this.knex.raw(query, [amountStr, userId, currency]);

    if (!row) {
      const action = operation === 'add' ? 'credit/lock' : 'debit/unlock';
      throw new Error(`INSUFFICIENT_BALANCE_FOR_${action.toUpperCase()}`);
    }

    return this.toEntity(row);
  }

  async findByUserAndCurrency(
    userId: string,
    currency: Currency,
  ): Promise<Wallet | null> {
    const row = await this.knex(this.table)
      .where({ user_id: userId, currency })
      .first();
    return this.toEntity(row);
  }

  async getAllUserWallets(userId: string): Promise<Wallet[]> {
    const rows = await this.knex(this.table)
      .where({ user_id: userId })
      .orderBy('is_default', 'desc');
    return rows.map(this.toEntity);
  }

  async credit(
    userId: string,
    currency: Currency,
    amount: string | number,
  ): Promise<Wallet> {
    return this.updateBalance(userId, currency, amount, 'balance', 'add');
  }

  async debit(
    userId: string,
    currency: Currency,
    amount: string | number,
  ): Promise<Wallet> {
    return this.updateBalance(
      userId,
      currency,
      amount,
      'balance',
      'subtract',
      'balance::numeric - locked_balance::numeric >= ' + amount,
    );
  }

  // Lock: move from available → locked (escrow)
  async lock(
    userId: string,
    currency: Currency,
    amount: string | number,
  ): Promise<Wallet> {
    return this.updateBalance(
      userId,
      currency,
      amount,
      'locked_balance',
      'add',
      'balance::numeric - locked_balance::numeric >= ' + amount,
    );
  }

  // Unlock: move from locked → available
  async unlock(
    userId: string,
    currency: Currency,
    amount: string | number,
  ): Promise<Wallet> {
    return this.updateBalance(
      userId,
      currency,
      amount,
      'locked_balance',
      'subtract',
      'locked_balance::numeric >= ' + amount,
    );
  }

  async createWallet(
    userId: string,
    currency: Currency,
    isDefault = false,
  ): Promise<Wallet> {
    const [row] = await this.knex(this.table)
      .insert({
        user_id: userId,
        currency,
        is_fiat: currency === 'NGN',
        is_default: isDefault,
      })
      .returning('*');

    this.logger.log(`Created ${currency} wallet for user ${userId}`);
    return this.toEntity(row)!;
  }
}
