/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { SessionService } from '../../modules/session/session.service';
import { FastifyRequest } from 'fastify';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private sessionService: SessionService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const user = this.sessionService.getUser(request);

    if (!user) {
      return false;
    }

    // This is the key: attach user to request
    (request as any).user = user;
    return true;
  }
}
