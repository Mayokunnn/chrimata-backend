import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('withdrawals', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('user_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table
      .uuid('wallet_id')
      .notNullable()
      .references('id')
      .inTable('wallets')
      .onDelete('CASCADE');

    table.decimal('amount', 24, 8).notNullable();
    table.string('currency', 10).notNullable();

    table.string('withdrawal_type', 20).notNullable(); // fiat | crypto
    table.string('destination', 255).notNullable(); // bank account or blockchain address
    table.string('network', 50).nullable(); // polygon, tron, bsc (for crypto)

    table.string('status', 20).defaultTo('pending'); // pending → processing → success → failed
    table.string('our_reference', 100).unique().notNullable();
    table.string('provider_reference', 100).nullable();

    table.decimal('fee', 24, 8).defaultTo(0);
    table.decimal('amount_sent', 24, 8).nullable();
    table.string('review_status', 20).defaultTo('auto'); // auto | manual_review

    table.string('tx_hash', 100).nullable();
    table.timestamp('processed_at').nullable();
    table.timestamp('failed_at').nullable();
    table.text('failure_reason').nullable();

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    table.index(['user_id', 'status']);
    table.index('tx_hash');
    table.index('created_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('withdrawals');
}
