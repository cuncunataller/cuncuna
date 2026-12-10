const { cloudinary } = require('../config/cloudinary');
const { env, assertEnv } = require('../config/env');

/**
 * Returns a signature so the browser can upload straight to Cloudinary.
 * Only `timestamp` and `folder` are signed; the API secret never leaves the server.
 */
function createSignature(req, res, next) {
  try {
    assertEnv(['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']);
    const { folder } = req.body;
    const timestamp = Math.round(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, env.CLOUDINARY_API_SECRET);

    return res.json({
      signature,
      timestamp,
      folder,
      apiKey: env.CLOUDINARY_API_KEY,
      cloudName: env.CLOUDINARY_CLOUD_NAME,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createSignature };
