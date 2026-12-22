import mongoose from 'mongoose';

const mediaAssetSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    secureUrl: { type: String, required: true, trim: true },
    resourceType: {
      type: String,
      enum: ['image', 'raw', 'video', 'auto'],
      default: 'image',
      required: true,
    },
    format: { type: String, trim: true, default: '' },
    bytes: { type: Number, default: 0, min: 0 },
    originalFilename: { type: String, trim: true, default: '' },
    folder: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model('MediaAsset', mediaAssetSchema);
