import { TimeOutInterceptor } from './common/interceptors/timeout.interceptor';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AllExceptionFilter } from './common/filters/http-exception.filter';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);
    const port = Number(process.env.PORT) || 3005;

    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionFilter());
    app.useGlobalInterceptors(new TimeOutInterceptor());
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
      }),
    );
    const corsOrigins = (process.env.CORS_ORIGINS ||
      'http://localhost:3000,http://localhost:3001,http://localhost:3005')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);

    app.enableCors({
      origin: corsOrigins,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    });

     const options = new DocumentBuilder()
       .setTitle('Proyección API')
       .setDescription('Proyecto Minutas App')
       .setVersion('1.0.0')
       .addBearerAuth()
       .build();

     const document = SwaggerModule.createDocument(app, options);
     SwaggerModule.setup('/api/docs', app, document, {
       swaggerOptions: { filter: true },
     });

    await app.listen(port);
    process.stdout.write(`Servidor disponible en http://localhost:${port}\n`);
  } catch (error) {
    process.stderr.write('Error fatal durante el arranque:\n');
    process.stderr.write(((error as any).stack || (error as any).message || error) + '\n');
    process.exit(1);
  }
}

process.on('uncaughtException', (err) => {
  process.stderr.write('Excepción no controlada: ' + err.stack + '\n');
  process.exit(1);
});

bootstrap();
