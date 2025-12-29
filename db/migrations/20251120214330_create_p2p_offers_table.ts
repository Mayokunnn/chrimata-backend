import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('p2p_offers', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('user_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table.string('type', 10).notNullable(); // BUY or SELL
    table.string('crypto', 20).notNullable(); // USDT, USDC, cNGN
    table.string('fiat', 10).defaultTo('NGN');
    table.decimal('price', 18, 4).notNullable();
    table.decimal('min_amount', 18, 4).notNullable();
    table.decimal('max_amount', 18, 4).notNullable();
    table.integer('time_limit_minutes').defaultTo(15);
    table.decimal('spread', 10, 4).defaultTo(0); // percentage
    table.integer('max_daily_trades').defaultTo(100);
    table.json('allowed_payment_methods').notNullable(); // array of payment_method_ids
    table.text('terms').nullable();
    table.boolean('is_active').defaultTo(true);
    table.boolean('auto_reply_enabled').defaultTo(true);
    table.text('auto_reply_message').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['type', 'crypto', 'fiat', 'is_active']);
    table.index('user_id');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('p2p_offers');
}
