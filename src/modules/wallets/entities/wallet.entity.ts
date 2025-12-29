import { Expose } from 'class-transformer';

export type Currency = 'USDT' | 'USDC' | 'cNGN' | 'NGN';

export class Wallet {
  id: string;
  user_id: string;
  currency: Currency;
  balance: string;
  locked_balance: string;
  is_fiat: boolean;
  is_default: boolean;
  wallet_type: string;
  description: string | null;
  created_at: Date;
  updated_at: Date;

  @Expose()
  get available_balance(): string {
    return (parseFloat(this.balance) - parseFloat(this.locked_balance)).toFixed(
      18,
    );
  }

  constructor(partial: Partial<Wallet>) {
    Object.assign(this, partial);
  }
}
