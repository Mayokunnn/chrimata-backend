import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('audit_ledger', (table) => {
    table.uuid('id');
    table.uuid('user_id');
    table.uuid('wallet_id');
    table.decimal('amount');
    table.string('type'); // debit, credit
    table.string('reason'); // deposit, withdrawal, trade_lock, trade_release
    table.uuid('related_id'); // deposit_id, withdrawal_id, trade_id
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('audit_ledger');
}
