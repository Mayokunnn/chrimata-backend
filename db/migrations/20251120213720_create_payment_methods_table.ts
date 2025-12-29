import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('payment_methods', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('user_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table.string('type', 50).notNullable(); // bank_transfer, mobile_money, card
    table.string('provider', 100); // GTBank, Opay, Palmpay, Kuda, etc.
    table.json('details').notNullable(); // { bank_code, account_number, account_name, phone? }
    table.boolean('is_verified').defaultTo(false);
    table.boolean('is_enabled').defaultTo(true);
    table.boolean('is_primary').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['user_id', 'is_enabled']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('payment_methods');
}
