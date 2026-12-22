import mongoose from 'mongoose';

/**
 * Privacy-conscious page view event.
 * Retention TTL index intentionally deferred until deletion dependencies are finalized.
 */
const pageViewSchema = new mongoose.Schema(
  {
    visitorId: {
      type: String,
      required: true,
      trim: true,
    },
    sessionId: {
      type: String,
      required: true,
      trim: true,
    },
    pagePath: { type: String, required: true, trim: true },
    pageTitle: { type: String, trim: true, default: '' },
    referrer: { type: String, trim: true, default: 'direct' },
    visitedAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: false }
);

pageViewSchema.index({ visitedAt: -1 });
pageViewSchema.index({ visitorId: 1, visitedAt: -1 });
pageViewSchema.index({ sessionId: 1, visitedAt: -1 });

export const PageView = mongoose.models.PageView || mongoose.model('PageView', pageViewSchema);
