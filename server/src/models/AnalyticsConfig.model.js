import mongoose from 'mongoose';

/**
 * Aggregate-only analytics configuration and consent counters.
 * Stores no individual visitor IDs, IPs, or fingerprints.
 */
const analyticsConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
      immutable: true,
    },
    enabled: { type: Boolean, default: true },
    retentionDays: { type: Number, default: 90, min: 7, max: 365 },
    acceptedCount: { type: Number, default: 0, min: 0 },
    rejectedCount: { type: Number, default: 0, min: 0 },
    withdrawnCount: { type: Number, default: 0, min: 0 },
    lastCleanupAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const AnalyticsConfig =
  mongoose.models.AnalyticsConfig ||
  mongoose.model('AnalyticsConfig', analyticsConfigSchema);
