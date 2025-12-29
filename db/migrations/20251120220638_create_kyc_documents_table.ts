import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('kyc_documents', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table
      .uuid('user_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table.string('type', 50).notNullable(); // nin, bvn, passport, drivers_license, selfie
    table.string('document_url').notNullable();
    table.json('extracted_data').nullable();
    table.string('status', 20).defaultTo('pending'); // pending → verified → rejected
    table.text('rejection_reason').nullable();
    table.timestamp('verified_at').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.index(['user_id', 'type']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('kyc_documents');
}
