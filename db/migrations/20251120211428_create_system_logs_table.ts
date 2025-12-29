import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('system_logs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('user_id')
      .references('id')
      .inTable('users')
      .onDelete('SET NULL');

    table.string('action', 100).notNullable(); // login, deposit, withdrawal, kyc_upload, trade_created, etc.
    table.string('ip_address', 45).nullable();
    table.text('user_agent').nullable();
    table.string('country', 10).nullable();

    table.string('severity', 20).defaultTo('info'); // info | warning | critical

    table.json('meta').nullable(); // Extra data (e.g., amount, trade_id)
    table.boolean('is_suspicious').defaultTo(false);
    table.text('note').nullable();

    table.timestamp('created_at').defaultTo(knex.fn.now());

    table.index(['user_id', 'action']);
    table.index('created_at');
    table.index('is_suspicious');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('system_logs');
}
