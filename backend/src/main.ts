import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/http-exception.filter';
import { TransformInterceptor } from './common/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. All API endpoints prefixed with /api/v1
  app.setGlobalPrefix('api/v1');

  // 2. Enable CORS for frontend Vite development server
  app.enableCors({
    origin: 'http://localhost:5173',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // 3. Apply global validation piping for DTO schemas
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // 4. Apply global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // 5. Apply global response formatter interceptor
  app.useGlobalInterceptors(new TransformInterceptor());

  const port = process.env.PORT || 5000;
  await app.listen(port);
  console.log(`Weight Management Backend running on: http://localhost:${port}/api/v1`);
}
bootstrap();
