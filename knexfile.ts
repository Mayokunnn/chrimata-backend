import 'dotenv/config';
import type { Knex } from 'knex';

const knexConfig: { [key: string]: Knex.Config } = {
  development: {
    client: 'postgresql',
    connection: {
      host: process.env.POSTGRES_HOST || '127.0.0.1',
      port: Number(process.env.POSTGRES_PORT) || 5432,
      user: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || '',
      database: process.env.POSTGRES_DB || 'chrimata',
    },
    migrations: { directory: './db/migrations' },
    seeds: { directory: './db/seeds' },
    debug: false,
  },

  production: {
    client: 'postgresql',
    connection: process.env.DATABASE_URL!,
    pool: { min: 2, max: 10 },
    migrations: { directory: './db/migrations' },
  },
};

export default knexConfig;
