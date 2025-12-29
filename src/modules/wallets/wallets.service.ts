/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable } from '@nestjs/common';
import { Currency, Wallet } from './entities/wallet.entity';
import { WalletsRepository } from './wallet.repository';

@Injectable()
export class WalletsService {
  constructor(private readonly walletsRepo: WalletsRepository) {}

  async createUserWallets(userId: string): Promise<void> {
    const defaultCurrencies: Currency[] = ['NGN', 'USDT', 'USDC'];
    for (const currency of defaultCurrencies) {
      await this.walletsRepo.createWallet(userId, currency, currency === 'NGN');
    }
  }

  async getUserWallet(userId: string, currency: Currency): Promise<Wallet> {
    const wallet = await this.walletsRepo.findByUserAndCurrency(
      userId,
      currency,
    );
    if (!wallet) throw new Error('WALLET_NOT_FOUND');
    return wallet;
  }

  async getBalances(userId: string): Promise<Record<Currency, Wallet>> {
    const wallets = await this.walletsRepo.getAllUserWallets(userId);
    return wallets.reduce((acc, w) => ({ ...acc, [w.currency]: w }), {} as any);
  }

  async creditWallet(
    userId: string,
    amount: string | number,
    currency: Currency,
  ) {
    return this.walletsRepo.credit(userId, currency, amount);
  }

  async debitWallet(
    userId: string,
    amount: string | number,
    currency: Currency,
  ) {
    return this.walletsRepo.debit(userId, currency, amount);
  }

  async lockBalance(
    userId: string,
    amount: string | number,
    currency: Currency,
  ) {
    return this.walletsRepo.lock(userId, currency, amount);
  }

  async unlockBalance(
    userId: string,
    amount: string | number,
    currency: Currency,
  ) {
    return this.walletsRepo.unlock(userId, currency, amount);
  }
}
