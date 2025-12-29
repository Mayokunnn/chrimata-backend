/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { FastifyRequest } from 'fastify';
import { DatabaseLoggerService } from '../logger/databse-logger.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly dbLogger: DatabaseLoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();

    // Now TypeScript knows request.user exists!
    const userId = (request as any).user?.id;
    const ip =
      request.ip || (request.headers['x-forwarded-for'] as string) || 'unknown';
    const userAgent = request.headers['user-agent'] as string;

    const { method, url } = request;

    return next.handle().pipe(
      tap(async () => {
        await this.dbLogger.insertLog({
          userId,
          action: 'HTTP_REQUEST',
          ip,
          userAgent,
          meta: {
            method,
            url,
            path: request.routeOptions?.url,
            status: 'success',
            timestamp: new Date().toISOString(),
          },
        });
      }),
    );
  }
}
