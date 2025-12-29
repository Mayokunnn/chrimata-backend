// db/migrations/20251120210754_create_wallets_table.ts

import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('wallets', (table) => {
    // Primary Key
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.boolean('is_default').defaultTo(false);

    // Foreign Key + Ownership
    table
      .uuid('user_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE')
      .index(); // index for fast lookups by user

    // Currency & Balance
    table.string('currency', 10).notNullable(); // USDT, USDC, cNGN, NGN
    table.decimal('balance', 36, 18).defaultTo('0'); // huge precision for stablecoins & future-proofing
    table.boolean('is_fiat').defaultTo(false); // true only for NGN wallet

    // Locked / Reserved amounts (critical for P2P escrow!)
    table.decimal('available_balance', 36, 18).defaultTo('0');
    table.decimal('locked_balance', 36, 18).defaultTo('0'); // funds in active trades/escrow

    // Metadata
    table.string('wallet_type', 20).defaultTo('custodial'); // custodial | non_custodial (future)
    table.text('description').nullable(); // e.g., "Main USDT Wallet"

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Constraints
    table.unique(['user_id', 'currency']); // One wallet per currency per user
    table.index(['user_id', 'currency']);
    table.index('is_fiat');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('wallets');
}
