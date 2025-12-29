import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import helmet from '@fastify/helmet';
import fastifyCsrf from '@fastify/csrf-protection';
import secureSession from '@fastify/secure-session';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: true }),
    { snapshot: true },
  );
  app.enableCors();

  await app.register(secureSession, {
    secret: process.env.SESSION_SECRET!,
    salt: Buffer.from('chrimatasalt2025', 'utf8'),
    cookieName: process.env.SESSION_NAME || 'chrimata_session',
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    },
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.enableVersioning({
    type: VersioningType.URI,
  });

  await app.register(helmet);

  await app.register(fastifyCsrf);

  await app.listen(process.env.PORT ?? 3000);
  console.log(`Chrimata P2P running on port ${process.env.PORT ?? 3000}`);
}
bootstrap();
