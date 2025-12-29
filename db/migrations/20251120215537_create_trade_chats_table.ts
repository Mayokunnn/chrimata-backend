import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('trade_chats', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('trade_id')
      .notNullable()
      .references('id')
      .inTable('p2p_trades')
      .onDelete('CASCADE');
    table.uuid('sender_id').notNullable().references('id').inTable('users');
    table.text('message').notNullable();
    table.string('attachment_url').nullable();
    table.boolean('is_read').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.index('trade_id');
    table.index('created_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('trade_chats');
}
