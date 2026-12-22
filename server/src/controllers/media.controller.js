import { uploadMediaAsset, deleteMediaAssetById } from '../services/media.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const handleUploadMedia = asyncHandler(async (req, res) => {
  const asset = await uploadMediaAsset(req.file);
  res.status(201).json({
    success: true,
    asset: {
      id: String(asset._id),
      publicId: asset.publicId,
      secureUrl: asset.secureUrl,
      resourceType: asset.resourceType,
      format: asset.format,
      bytes: asset.bytes,
      originalFilename: asset.originalFilename,
      createdAt: asset.createdAt,
    },
  });
});

export const handleDeleteMedia = asyncHandler(async (req, res) => {
  const result = await deleteMediaAssetById(req.params.id);
  res.status(200).json({ success: true, ...result });
});
