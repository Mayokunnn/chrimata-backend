/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */

import { InjectConnection } from 'nest-knexjs';
import { Transaction } from './entities/transaction.entity';
import { Logger } from '@nestjs/common';
import { Knex } from 'knex';

export class TransactionsRepository {
  private readonly logger = new Logger(TransactionsRepository.name);
  private readonly table = 'transactions';

  constructor(@InjectConnection() private readonly knex: Knex) {}

  private toEntity(row: any): Transaction {
    if (!row) return null as any;
    return new Transaction({
      ...row,
    });
  }
}
