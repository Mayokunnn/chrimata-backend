import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('escrow_transactions', (table) => {
    table.uuid('id');
    table.uuid('trade_id');
    table.uuid('wallet_id');
    table.decimal('amount');
    table.string('status'); // locked, released, refunded
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('escrow_transactions');
}
