export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'reversed';

export type TransactionType =
  | 'deposit'
  | 'withdrawal'
  | 'p2p_send'
  | 'p2p_receive'
  | 'merchant_payment'
  | 'merchant_refund'
  | 'fee'
  | 'escrow_lock'
  | 'escrow_release';

export class Transaction {
  id: string;

  wallet_id: string;
  deposit_id?: string | null;
  withdrawal_id?: string | null;
  trade_id?: string | null;

  type: TransactionType;

  amount: number;
  currency: string;

  balance_before: string;
  balance_after: string;

  reference: string;
  related_transaction_id?: string | null;

  status: TransactionStatus;
  description?: string | null;

  meta?: Record<string, any> | null;
  initiated_by?: string | null;

  created_at: Date;
  updated_at: Date;

  constructor(partial: Partial<Transaction>) {
    Object.assign(this, partial);
  }
}
