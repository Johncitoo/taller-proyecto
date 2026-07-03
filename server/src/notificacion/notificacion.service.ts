import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { NOTIFICACION } from 'src/common/models/models';
import { INotificacion } from 'src/common/interfaces/notificacion.interface';

@Injectable()
export class NotificacionService {
  constructor(
    @InjectModel(NOTIFICACION.name)
    private readonly model: Model<INotificacion>,
  ) {}

  async create(data: {
    targetRole: string;
    targetUserId?: string;
    titulo: string;
    mensaje: string;
    tipo: string;
    dedupeKey?: string;
    metadata?: Record<string, any>;
  }): Promise<INotificacion> {
    if (data.dedupeKey) {
      return this.model
        .findOneAndUpdate(
          { dedupeKey: data.dedupeKey },
          {
            $set: {
              ...data,
              leida: false,
              archivada: false,
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        )
        .exec();
    }

    return new this.model(data).save();
  }

  async findByRole(targetRole: string): Promise<INotificacion[]> {
    return this.model
      .find({ targetRole, archivada: false })
      .sort({ leida: 1, createdAt: -1 })
      .limit(20)
      .exec();
  }

  async findForUser(
    targetRole: string,
    targetUserId: string,
    options?: { includeArchived?: boolean; limit?: number },
  ): Promise<INotificacion[]> {
    const { includeArchived = false, limit = 20 } = options || {};

    const query: Record<string, any> = {
      $or: [{ targetRole }, { targetUserId }],
    };
    if (!includeArchived) {
      query.archivada = false;
    }

    return this.model
      .find(query)
      .sort({ leida: 1, createdAt: -1 })
      .limit(limit)
      .exec();
  }

  async markAsRead(id: string): Promise<INotificacion> {
    const notification = await this.model
      .findByIdAndUpdate(id, { leida: true }, { new: true })
      .exec();

    if (!notification) {
      throw new NotFoundException(`Notificación con ID ${id} no encontrada.`);
    }

    return notification;
  }

  async archive(id: string): Promise<INotificacion> {
    const notification = await this.model
      .findByIdAndUpdate(id, { archivada: true, leida: true }, { new: true })
      .exec();

    if (!notification) {
      throw new NotFoundException(`Notificación con ID ${id} no encontrada.`);
    }

    return notification;
  }

  async archiveReadOlderThan(days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const result = await this.model
      .updateMany(
        { leida: true, archivada: false, updatedAt: { $lt: since } },
        { $set: { archivada: true } },
      )
      .exec();

    return {
      archived: result.modifiedCount,
      days,
    };
  }
}
