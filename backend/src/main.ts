import './polyfills';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import compression from 'compression';
import errorHandler from 'errorhandler';
import helmet from 'helmet';
import { urlencoded } from 'express';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import passport from 'passport';
import { ExceptionHelper } from './Helper/Exception.helper';
import { CommonSeederService } from './Database/Seeds/CommonSeeder.service';
import { ConfigService } from '@nestjs/config';
import { corsOriginCallback } from './Config/Cors';

async function bootstrap() {
  const isProd = process.env.NODE_ENV === 'production';
  const enableSwagger = !isProd || process.env.ENABLE_SWAGGER === 'true';

  const app = await NestFactory.create(AppModule, { 
    rawBody: true,
    cors: { 
      origin: corsOriginCallback,
      credentials: true, 
      exposedHeaders: ['Retry-After', 'X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset']
    } 
  });

  // Honor X-Forwarded-For from nginx / cloud reverse proxies for rate limiting and IP logs.
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: enableSwagger ? ["'self'", "'unsafe-inline'"] : ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'https:', 'wss:'],
        frameAncestors: ["'none'"],
      },
    },
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
  }));

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
  });
  app.use(compression());
  if (!isProd) {
    app.use(errorHandler());
  }
  app.use(urlencoded({ limit: '10mb', extended: true }));
  app.use(passport.initialize());
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.useGlobalFilters(new ExceptionHelper());
  if (enableSwagger) {
    const config = new DocumentBuilder()
      .setTitle('Flazly API')
      .addBearerAuth()
      .setDescription('Flazly Instagram Sales Agent & CRM API Documentation')
      .setVersion('1.0')
      .setExternalDoc('Postman Collection', '/swagger-json')
      .setContact("Flazly Compliance", "https://flazly.com", "app.flazly@gmail.com")
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('swagger', app, document, { swaggerOptions: { tagsSorter: 'alpha', enableSearch: true } });
  }
  const _ConfigService = app.get(ConfigService);
  
  const port = parseInt(process.env.PORT) || 8001;
  await app.listen(port, '0.0.0.0', () => {
    console.log(`[NestApplication] Server listening on port ${port}`);
  });

  if (_ConfigService.get("Database.Seed") == "true") {
    const _CommonSeederService = app.get(CommonSeederService);
    await _CommonSeederService.Run();
  }
}
bootstrap();
