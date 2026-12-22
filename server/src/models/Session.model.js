import mongoose from 'mongoose';
import { DEVICE_CATEGORIES } from '../validators/common.validator.js';

/**
 * Privacy-conscious anonymous session record.
 * Retention TTL index intentionally deferred until deletion dependencies are finalized.
 */
const sessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    visitorId: {
      type: String,
      required: true,
      trim: true,
    },
    startedAt: { type: Date, required: true, default: Date.now },
    lastActivityAt: { type: Date, required: true, default: Date.now },
    endedAt: { type: Date, default: null },
    pageCount: { type: Number, default: 1, min: 1 },
    deviceCategory: {
      type: String,
      enum: DEVICE_CATEGORIES,
      default: 'other',
    },
  },
  { timestamps: false }
);

sessionSchema.index({ visitorId: 1, startedAt: -1 });

export const Session = mongoose.models.Session || mongoose.model('Session', sessionSchema);
