import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('transactions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));

    table.string('type', 30).notNullable();
    // deposit | withdrawal | p2p_send | p2p_receive | merchant_payment | merchant_refund | fee | escrow_lock | escrow_release

    table.decimal('amount', 24, 8).notNullable(); // Positive = credit, Negative = debit
    table.string('currency', 10).notNullable(); // USDT, USDC, NGN, cNGN

    table.decimal('balance_before', 24, 8).notNullable();
    table.decimal('balance_after', 24, 8).notNullable();

    table.string('reference', 100).unique().notNullable();

    // Links to other tables
    table
      .uuid('deposit_id')
      .references('id')
      .inTable('deposits')
      .onDelete('SET NULL');
    table
      .uuid('withdrawal_id')
      .references('id')
      .inTable('withdrawals')
      .onDelete('SET NULL');
    table
      .uuid('trade_id')
      .references('id')
      .inTable('p2p_trades')
      .onDelete('SET NULL');
    table
      .uuid('wallet_id')
      .notNullable()
      .references('id')
      .inTable('wallets')
      .onDelete('RESTRICT');

    table
      .uuid('initiated_by')
      .nullable()
      .references('id')
      .inTable('users')
      .onDelete('SET NULL');
    table
      .uuid('related_transaction_id')
      .nullable()
      .references('id')
      .inTable('transactions')
      .onDelete('SET NULL');

    table.string('status', 20).defaultTo('completed'); // pending → completed → failed → reversed
    table.text('description').nullable();
    table.json('meta').nullable(); // Extra context (e.g., QR code ID, merchant name)

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['wallet_id', 'created_at']);
    table.index('type');
    table.index('reference');
    table.index('trade_id');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('transactions');
}
