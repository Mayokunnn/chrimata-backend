import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('rates', (table) => {
    table.increments('id');
    table.string('pair', 20).unique().notNullable(); // USDT_NGN, USDC_NGN
    table.decimal('buy_rate', 15, 2).notNullable();
    table.decimal('sell_rate', 15, 2).notNullable();
    table.string('provider', 50).nullable(); // binance, kucoin, internal
    table.json('raw_source').nullable();
    table.string('source', 50).defaultTo('manual');
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('rates');
}
