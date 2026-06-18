import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { PlatoModule } from './plato/plato.module';
import { MenuDiarioModule } from './menudiario/menudiario.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SucursalModule } from './sucursal/sucursal.module';
import { IngredienteModule } from './ingrediente/ingrediente.module';
import { IngredientexplatoModule } from './Ingredientexplato/ingredientexplato.module';
import { RecetaModule } from './receta/receta.module';
import { ProyeccionModule } from './proyeccion/proyeccion.module';
import { EstructuraModule } from './estructura/estructura.module';
import { NotificacionModule } from './notificacion/notificacion.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env.development', 'server/.env.development'],
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uri = configService.get<string>('URI_MONGODB');

        if (!uri) {
          throw new Error('URI_MONGODB no está configurada.');
        }

        return {
          uri,
          dbName: configService.get<string>('MONGODB_DB_NAME', 'test'),
          serverSelectionTimeoutMS: 10000,
          autoIndex: false,
          tlsAllowInvalidCertificates:
            configService.get<string>(
              'MONGODB_TLS_ALLOW_INVALID_CERTIFICATES',
              'false',
            ) === 'true',
        };
      },
    }),
    UserModule,
    PlatoModule,
    MenuDiarioModule,
    AuthModule,
    SucursalModule,
    IngredienteModule,
    IngredientexplatoModule,
    RecetaModule,
    ProyeccionModule,
    EstructuraModule,
    NotificacionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
