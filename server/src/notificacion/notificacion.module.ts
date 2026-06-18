import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { NOTIFICACION } from 'src/common/models/models';
import { NotificacionSchema } from './schema/notificacion.schema';
import { NotificacionController } from './notificacion.controller';
import { NotificacionService } from './notificacion.service';

@Module({
  imports: [
    MongooseModule.forFeatureAsync([
      {
        name: NOTIFICACION.name,
        useFactory: () => NotificacionSchema,
      },
    ]),
  ],
  controllers: [NotificacionController],
  providers: [NotificacionService],
  exports: [NotificacionService],
})
export class NotificacionModule {}
