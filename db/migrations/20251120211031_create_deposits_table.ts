import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('deposits', (table) => {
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

    table.decimal('amount', 18, 2).notNullable(); // NGN amount
    table.string('currency', 10).defaultTo('NGN');

    table.string('payment_provider', 50).notNullable(); // paystack, flutterwave, mono, payze
    table.string('provider_reference', 100).unique().notNullable();
    table.string('our_reference', 100).unique().notNullable(); // your internal ref
    table.string('channel', 50).nullable(); // card, bank_transfer, ussd, pay_with_bank

    table.string('status', 20).defaultTo('pending'); // pending → success → failed
    table.json('provider_response').nullable(); // raw webhook payload

    table.boolean('is_test_mode').defaultTo(false);

    table.timestamp('verified_at').nullable();
    table.timestamp('failed_at').nullable();
    table.text('failure_reason').nullable();

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    table.index(['user_id', 'status']);
    table.index('provider_reference');
    table.index('our_reference');
    table.index('created_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('deposits');
}
