import { Provider } from '@nestjs/common';
import knex, { Knex } from 'knex';
import knexConfig from '../../knexfile';

const env = process.env.NODE_ENV || 'development';
const config = knexConfig[env];

export const KNEX_CONNECTION = 'KNEX_CONNECTION';

export const KnexProvider: Provider = {
  provide: KNEX_CONNECTION,
  useFactory: async (): Promise<Knex> => {
    const knexInstance = knex(config);

    try {
      await knexInstance.raw('SELECT 1');
      console.log('Knex connected successfully');
    } catch (err) {
      console.error('Knex connection failed:', err);
      throw err;
    }

    return knexInstance;
  },
};
