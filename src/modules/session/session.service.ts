/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Global, Injectable } from '@nestjs/common';
import { FastifyRequest } from 'fastify';

@Global()
@Injectable()
export class SessionService {
  setUser(
    req: FastifyRequest,
    user: { id: string; email: string; kycVerified: boolean },
  ) {
    req.session.set('user', {
      id: user.id,
      email: user.email,
      kycVerified: user.kycVerified,
      loggedInAt: Date.now(),
    });
  }

  getUser(
    req: FastifyRequest,
  ): { id: string; email: string; kycVerified: boolean } | null {
    return req.session.get('user') || null;
  }

  destroy(req: FastifyRequest) {
    req.session.delete();
  }

  set2FA(req: FastifyRequest, verified: boolean) {
    req.session.set('2fa_verified', verified);
  }

  is2FAVerified(req: FastifyRequest): boolean {
    return !!req.session.get('2fa_verified');
  }
}
