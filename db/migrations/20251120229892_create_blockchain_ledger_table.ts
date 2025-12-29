import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('blockchain_ledger', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('wallet_id')
      .references('id')
      .inTable('wallets')
      .onDelete('SET NULL');
    table
      .uuid('transaction_id')
      .references('id')
      .inTable('transactions')
      .onDelete('SET NULL');
    table
      .uuid('trade_id')
      .references('id')
      .inTable('p2p_trades')
      .onDelete('SET NULL');

    table.string('tx_hash', 100).notNullable().unique();
    table.string('network', 50).notNullable(); // polygon, bsc, tron, ethereum
    table.string('from_address', 100).notNullable();
    table.string('to_address', 100).notNullable();
    table.decimal('amount', 24, 8).notNullable();
    table.string('token', 20).notNullable(); // USDT, USDC

    table.string('direction', 10).notNullable(); // inbound | outbound
    table.string('status', 20).defaultTo('pending'); // pending → confirmed → failed

    table.bigInteger('block_number').nullable();
    table.integer('confirmations').defaultTo(0);
    table.timestamp('confirmed_at').nullable();

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    table.index('tx_hash');
    table.index(['wallet_id', 'network']);
    table.index('trade_id');
    table.index('confirmed_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('blockchain_ledger');
}
