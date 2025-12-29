// src/types/session.d.ts
import '@fastify/secure-session';

declare module '@fastify/secure-session' {
  interface SessionData {
    user?: {
      id: string;
      email: string;
      kycVerified: boolean;
      email: string;
      isMerchant?: boolean;
      loginIp?: string;
      loggedInAt: number;
    };
    '2fa_verified'?: boolean;
    [key: string]: any; // optional: allow any extra data
  }
}
