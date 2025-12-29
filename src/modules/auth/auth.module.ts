import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersRepository } from '../users/users.repository';
import { DatabaseLoggerService } from 'src/common/logger/databse-logger.service';
import { SessionService } from '../session/session.service';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    UsersRepository,
    DatabaseLoggerService,
    SessionService,
  ],
})
export class AuthModule {}
