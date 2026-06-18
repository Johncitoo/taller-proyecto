export interface INotificacion extends Document {
  _id?: string;
  targetRole: string;
  targetUserId?: string;
  titulo: string;
  mensaje: string;
  tipo: string;
  leida: boolean;
  archivada: boolean;
  dedupeKey?: string;
  metadata?: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}
