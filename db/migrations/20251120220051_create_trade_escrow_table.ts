import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('trade_escrow', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('trade_id')
      .unique()
      .notNullable()
      .references('id')
      .inTable('p2p_trades')
      .onDelete('CASCADE');
    table.string('tx_hash', 100).unique().nullable();
    table.string('network', 50).notNullable();
    table.string('status', 20).defaultTo('pending'); // pending → confirmed → released
    table.integer('confirmations').defaultTo(0);
    table.timestamp('confirmed_at').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('trade_escrow');
}
