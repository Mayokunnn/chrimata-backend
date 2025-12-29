import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('wallet_addresses', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('wallet_id')
      .notNullable()
      .references('id')
      .inTable('wallets')
      .onDelete('CASCADE');
    table.string('address').notNullable().unique();
    table.string('network', 50).notNullable(); // polygon, bsc, tron, etc.
    table.boolean('is_primary').defaultTo(false);
    table.string('label', 100); // e.g., "Deposit Address - Jan 2026"
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.index('wallet_id');
    table.index('address');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('wallet_addresses');
}
