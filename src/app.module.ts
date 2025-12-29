import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';
import { WalletsModule } from './modules/wallets/wallets.module';
import { AuthModule } from './modules/auth/auth.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { DepositsModule } from './modules/deposits/deposits.module';
import { WithdrawalsModule } from './modules/withdrawals/withdrawals.module';
import { MerchantsModule } from './modules/merchants/merchants.module';
import { KycModule } from './modules/kyc/kyc.module';
import { RatesModule } from './modules/rates/rates.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { QrModule } from './modules/qr/qr.module';
import { KnexModule } from 'nest-knexjs';
import knexConfig from 'knexfile';

@Module({
  imports: [
    ConfigModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 3,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 20,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 100,
      },
    ]),
    UsersModule,
    WalletsModule,
    AuthModule,
    TransactionsModule,
    DepositsModule,
    WithdrawalsModule,
    MerchantsModule,
    KycModule,
    RatesModule,
    NotificationsModule,
    QrModule,
    KnexModule.forRootAsync({
      useFactory: () => ({
        config: knexConfig[process.env.NODE_ENV || 'development'],
      }),
      name: 'default',
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
