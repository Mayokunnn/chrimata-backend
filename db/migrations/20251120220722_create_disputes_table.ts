import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('disputes', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('trade_id')
      .notNullable()
      .references('id')
      .inTable('p2p_trades')
      .onDelete('CASCADE');
    table.uuid('raised_by').notNullable().references('id').inTable('users');
    table.text('reason').notNullable();
    table.string('status', 20).defaultTo('open'); // open → resolved → closed
    table.uuid('resolved_by').references('id').inTable('users');
    table.text('resolution').nullable();
    table.timestamp('resolved_at').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('disputes');
}
