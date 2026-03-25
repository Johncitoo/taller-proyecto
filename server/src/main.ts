import { TimeOutInterceptor } from './common/interceptors/timeout.interceptor';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AllExceptionFilter } from './common/filters/http-exception.filter';
import { ValidationPipe } from '@nestjs/common';
// import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

// Intentar cargar .env.development de forma robusta
const possiblePaths = [
  path.join(process.cwd(), '.env.development'),
  path.join(process.cwd(), 'server', '.env.development'),
  path.resolve(__dirname, '../.env.development'),
  path.resolve(__dirname, '../../.env.development')
];

let envFile = '';
for (const p of possiblePaths) {
  if (fs.existsSync(p)) {
    envFile = p;
    break;
  }
}

if (envFile) {
  process.stdout.write('>>> CARGANDO ENV DESDE: ' + envFile + '\n');
  dotenv.config({ path: envFile });
} else {
  process.stdout.write('>>> ADVERTENCIA: No se encontró .env.development en ninguna ruta conocida.\n');
}

process.stdout.write('>>> PORT DESDE ENV: ' + process.env.PORT + '\n');

async function bootstrap() {
  try {
    process.stdout.write('>>> INICIANDO NESTFACTORY.CREATE...\n');
    const app = await NestFactory.create(AppModule);
    process.stdout.write('>>> APP CREADA EXITOSAMENTE.\n');
    
    // Forzar puerto 3005 para evitar conflictos con otros proyectos en el 3000
    const portFromEnv = process.env.PORT ? parseInt(process.env.PORT) : 3005;
    const finalPort = (portFromEnv === 3000) ? 3005 : portFromEnv;
    
    process.stdout.write('>>> EL SERVIDOR SE INICIARÁ EN EL PUERTO: ' + finalPort + '\n');

    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionFilter());
    app.useGlobalInterceptors(new TimeOutInterceptor());
    app.useGlobalPipes(new ValidationPipe());
    app.enableCors({
      origin: ['http://localhost:3001', 'http://localhost:3000', 'http://localhost:3005'],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    });

    // const options = new DocumentBuilder()
    //   .setTitle('Proyección API')
    //   .setDescription('Proyecto Minutas App')
    //   .setVersion('1.0.0')
    //   .addBearerAuth()
    //   .build();

    // const document = SwaggerModule.createDocument(app, options);
    // SwaggerModule.setup('/api/docs', app, document, {
    //   swaggerOptions: { filter: true },
    // });

    await app.listen(finalPort);
    process.stdout.write('>>> SERVIDOR LISTO Y ESCUCHANDO.\n');
  } catch (error) {
    process.stderr.write('>>> ERROR FATAL EN BOOTSTRAP:\n');
    process.stderr.write((error.stack || error.message || error) + '\n');
    process.exit(1);
  }
}

process.on('uncaughtException', (err) => {
  process.stderr.write('>>> UNCAUGHT EXCEPTION: ' + err.stack + '\n');
  process.exit(1);
});

bootstrap();
