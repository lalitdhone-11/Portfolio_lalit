import mongoose from 'mongoose';
import { CONSENT_STATUSES, DEVICE_CATEGORIES } from '../validators/common.validator.js';

/**
 * Privacy-conscious anonymous visitor record.
 * No browser/canvas/audio fingerprints and no permanent raw IP addresses.
 */
const visitorSchema = new mongoose.Schema(
  {
    visitorId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    firstVisitAt: { type: Date, required: true, default: Date.now },
    lastVisitAt: { type: Date, required: true, default: Date.now },
    consentStatus: {
      type: String,
      enum: CONSENT_STATUSES,
      default: 'denied',
      required: true,
    },
    deviceCategory: {
      type: String,
      enum: DEVICE_CATEGORIES,
      default: 'other',
    },
    browserCategory: { type: String, trim: true, default: 'other' },
    operatingSystemCategory: { type: String, trim: true, default: 'other' },
  },
  { timestamps: false }
);

visitorSchema.index({ lastVisitAt: -1 });

export const Visitor = mongoose.models.Visitor || mongoose.model('Visitor', visitorSchema);
