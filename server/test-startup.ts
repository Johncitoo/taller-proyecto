import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

const logFile = path.join(__dirname, 'test_result.txt');
fs.writeFileSync(logFile, '>>> INICIANDO PRUEBA DE ARRANQUE\n');

async function test() {
  const envFile = path.join(__dirname, '.env.development');
  fs.appendFileSync(logFile, '>>> BUSCANDO ENV EN: ' + envFile + '\n');
  dotenv.config({ path: envFile });

  fs.appendFileSync(logFile, '>>> PORT: ' + process.env.PORT + '\n');
  fs.appendFileSync(logFile, '>>> MONGO: ' + (process.env.URI_MONGODB ? 'DEFINIDO' : 'NO DEFINIDO') + '\n');

  try {
    fs.appendFileSync(logFile, '>>> LLAMANDO A NESTFACTORY.CREATE...\n');
    const app = await NestFactory.create(AppModule, { logger: false });
    fs.appendFileSync(logFile, '>>> APP CREADA EXITOSAMENTE!\n');
    process.exit(0);
  } catch (e) {
    fs.appendFileSync(logFile, '>>> ERROR FATAL EN ARRANQUE:\n');
    fs.appendFileSync(logFile, (e.stack || e.message || e) + '\n');
    process.exit(1);
  }
}
test();
