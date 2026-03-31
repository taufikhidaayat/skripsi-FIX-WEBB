import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { ValidationExceptionFilter } from './common/exceptions/validation-exception.filter';
import { TimezoneInterceptor } from './common/interceptors/timezone.interceptor';
import * as cookieParser from 'cookie-parser';
import { ApiKeyMiddleware } from './common/middleware/api-key.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('v1/api/');

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalInterceptors(new TimezoneInterceptor());

  const rawOrigins = process.env.ALLOWED_ORIGINS || '';
  const allowedOrigins = rawOrigins.split(',').map((origin) => origin.trim());

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: 'GET,POST,PUT,DELETE',
    allowedHeaders: 'Content-Type, Authorization, x-api-key',
  });

  app.useGlobalFilters(new ValidationExceptionFilter());

  app.use((cookieParser as any).default?.() || cookieParser());
  app.use(new ApiKeyMiddleware().use);

  const config = new DocumentBuilder()
    .setTitle('API Documentation')
    .setDescription('API documentation for all endpoints')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('v1/api-docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
