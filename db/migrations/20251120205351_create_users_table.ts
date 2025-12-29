import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('name', 100).notNullable();
    table.string('email', 255).unique().notNullable().index();
    table.string('phone', 20).unique().nullable().index();
    table.string('username', 50).unique().nullable();
    table.string('role', 20).defaultTo('user'); // admin | support | user
    table.text('device_fingerprint').nullable();

    table.text('password_hash').notNullable();

    table.integer('failed_login_attempts').defaultTo(0);
    table.timestamp('account_locked_until').nullable();

    table.boolean('two_fa_enabled').defaultTo(false);
    table.string('two_fa_secret').nullable();
    table.text('two_fa_backup_codes').nullable(); // JSON string

    table.boolean('is_active').defaultTo(true);
    table.boolean('email_verified').defaultTo(false);
    table.timestamp('email_verified_at').nullable();
    table.boolean('phone_verified').defaultTo(false);

    table.string('referral_code', 20).unique();
    table.uuid('referred_by').nullable().references('id').inTable('users');

    table.boolean('kyc_verified').defaultTo(false);
    table.timestamp('kyc_verified_at').nullable();
    table.string('kyc_level', 20).defaultTo('unverified');

    table.boolean('is_merchant').defaultTo(false);
    table.decimal('total_trade_volume', 20, 2).defaultTo(0);
    table.integer('completed_trades').defaultTo(0);

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at').nullable();
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('last_login_at').nullable();
    table.string('last_login_ip', 45).nullable();

    table.index(['kyc_verified', 'is_active']);
    table.index('is_merchant');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('users');
}
