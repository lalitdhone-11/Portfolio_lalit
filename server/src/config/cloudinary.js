import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

export function isCloudinaryConfigured(config = env) {
  return Boolean(
    config.CLOUDINARY_CLOUD_NAME &&
      config.CLOUDINARY_API_KEY &&
      config.CLOUDINARY_API_SECRET
  );
}

export function configureCloudinary(config = env) {
  if (!isCloudinaryConfigured(config)) {
    return { configured: false, client: null };
  }

  cloudinary.config({
    cloud_name: config.CLOUDINARY_CLOUD_NAME,
    api_key: config.CLOUDINARY_API_KEY,
    api_secret: config.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return { configured: true, client: cloudinary };
}

export const cloudinaryState = configureCloudinary(env);
export { cloudinary };
