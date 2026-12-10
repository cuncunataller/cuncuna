const cloudinary = require('cloudinary').v2;
const { env } = require('./env');

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

/** Audio files live in Cloudinary as resource_type "video". */
function toCloudinaryType(resourceType) {
  if (resourceType === 'audio') return 'video';
  if (['image', 'video', 'raw'].includes(resourceType)) return resourceType;
  return 'image';
}

/**
 * Deletes an asset from Cloudinary. Never throws: a failed cleanup must not
 * block the database operation (it is logged instead).
 */
async function destroyAsset(publicId, resourceType = 'image') {
  if (!publicId) return null;
  try {
    return await cloudinary.uploader.destroy(publicId, {
      resource_type: toCloudinaryType(resourceType),
      invalidate: true,
    });
  } catch (err) {
    console.error(`[cloudinary] No se pudo borrar ${publicId}:`, err.message);
    return null;
  }
}

/** Only accept URLs delivered by our own Cloudinary account. */
function isOwnCloudinaryUrl(url) {
  if (typeof url !== 'string') return false;
  return url.startsWith(`https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/`);
}

module.exports = { cloudinary, destroyAsset, toCloudinaryType, isOwnCloudinaryUrl };
