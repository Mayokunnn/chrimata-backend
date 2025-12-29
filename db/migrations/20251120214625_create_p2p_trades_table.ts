import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('p2p_trades', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('offer_id')
      .notNullable()
      .references('id')
      .inTable('p2p_offers')
      .onDelete('SET NULL');
    table.uuid('buyer_id').notNullable().references('id').inTable('users');
    table.uuid('seller_id').notNullable().references('id').inTable('users');
    table
      .uuid('buyer_payment_method_id')
      .references('id')
      .inTable('payment_methods');
    table.decimal('crypto_amount', 24, 8).notNullable();
    table.decimal('fiat_amount', 18, 4).notNullable();
    table.string('escrow_status', 20).defaultTo('locked'); // locked | released | refunded

    table.text('dispute_reason').nullable();
    table.uuid('dispute_opened_by').references('id').inTable('users');
    table.timestamp('dispute_opened_at').nullable();

    table.boolean('seller_marked_paid').defaultTo(false);
    table.boolean('buyer_marked_paid').defaultTo(false);

    table.string('trade_number', 50).unique().notNullable();

    table.string('status', 20).defaultTo('pending'); // pending → paid → released → completed/cancelled/disputed
    table.timestamp('paid_at').nullable();
    table.timestamp('released_at').nullable();
    table.timestamp('cancelled_at').nullable();
    table.timestamp('expires_at').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.index('status');
    table.index('buyer_id');
    table.index('seller_id');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('p2p_trades');
}
