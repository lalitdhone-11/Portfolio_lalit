import mongoose from 'mongoose';
import { cloudinary, configureCloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { MediaAsset } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

function ensureCloudinaryReady() {
  const hasOwn = (key) => Object.prototype.hasOwnProperty.call(process.env, key);
  const state = configureCloudinary({
    CLOUDINARY_CLOUD_NAME: hasOwn('CLOUDINARY_CLOUD_NAME')
      ? process.env.CLOUDINARY_CLOUD_NAME
      : env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: hasOwn('CLOUDINARY_API_KEY')
      ? process.env.CLOUDINARY_API_KEY
      : env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: hasOwn('CLOUDINARY_API_SECRET')
      ? process.env.CLOUDINARY_API_SECRET
      : env.CLOUDINARY_API_SECRET,
  });

  if (!state.configured) {
    throw new ApiError(503, 'Media storage service is not configured');
  }

  return state.client || cloudinary;
}

function uploadBufferToCloudinary(client, file, options) {
  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    });
    stream.end(file.buffer);
  });
}

export async function uploadMediaAsset(file, folder = 'portfolio-cms') {
  if (!file) {
    throw new ApiError(400, 'No file provided');
  }

  const client = ensureCloudinaryReady();
  const isPdf = file.mimetype === 'application/pdf';
  const resourceType = isPdf ? 'raw' : 'image';

  let uploadResult;
  try {
    uploadResult = await uploadBufferToCloudinary(client, file, {
      folder,
      resource_type: resourceType,
      use_filename: false,
      unique_filename: true,
    });
  } catch {
    throw new ApiError(502, 'Failed to upload media asset to storage provider');
  }

  try {
    const asset = await MediaAsset.create({
      publicId: uploadResult.public_id,
      secureUrl: uploadResult.secure_url,
      resourceType: uploadResult.resource_type || resourceType,
      format: uploadResult.format || (isPdf ? 'pdf' : ''),
      bytes: uploadResult.bytes || file.size || 0,
      originalFilename: file.originalname || '',
      folder,
    });
    return asset;
  } catch {
    // Clean up orphaned Cloudinary upload if DB write fails
    await client.uploader
      .destroy(uploadResult.public_id, { resource_type: resourceType })
      .catch(() => {});
    throw new ApiError(500, 'Failed to persist media asset metadata');
  }
}

export async function deleteMediaAssetById(assetId) {
  if (!mongoose.Types.ObjectId.isValid(assetId)) {
    throw new ApiError(400, 'Invalid media asset ID');
  }

  // Never trust client-provided public IDs; look up authoritative DB record first
  const asset = await MediaAsset.findById(assetId).lean();
  if (!asset) {
    throw new ApiError(404, 'Media asset not found');
  }

  const client = ensureCloudinaryReady();

  try {
    await client.uploader.destroy(asset.publicId, {
      resource_type: asset.resourceType === 'raw' ? 'raw' : 'image',
    });
  } catch {
    throw new ApiError(502, 'Failed to delete media asset from storage provider');
  }

  await MediaAsset.deleteOne({ _id: asset._id });
  return { id: String(asset._id), deleted: true };
}
