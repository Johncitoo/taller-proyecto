import * as mongoose from 'mongoose';

export const NotificacionSchema = new mongoose.Schema(
  {
    targetRole: {
      type: String,
      enum: ['admin', 'nutricionista', 'logistica'],
      required: true,
      index: true,
    },
    targetUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: false,
      index: true,
    },
    titulo: { type: String, required: true },
    mensaje: { type: String, required: true },
    tipo: {
      type: String,
      enum: ['minuta_pendiente', 'minuta_aprobada', 'minuta_rechazada', 'minuta_reenviada'],
      required: true,
    },
    leida: { type: Boolean, default: false, index: true },
    archivada: { type: Boolean, default: false, index: true },
    dedupeKey: { type: String, required: false, unique: true, sparse: true },
    metadata: { type: Object, default: {} },
  },
  { timestamps: true },
);
