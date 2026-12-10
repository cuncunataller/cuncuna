import axios from 'axios';
import { api } from './api';

export const FOLDERS = {
  logo: 'cuncuna/logo',
  hero: 'cuncuna/hero',
  process: 'cuncuna/process',
  compositions: 'cuncuna/compositions',
  resources: 'cuncuna/resources',
  team: 'cuncuna/team',
  group: 'cuncuna/group',
  gallery: 'cuncuna/gallery',
};

/** Asks the backend (JWT protected) for an upload signature for a folder. */
export async function getSignature(folder) {
  const { data } = await api.post('/cloudinary/signature', { folder });
  return data; // { signature, timestamp, apiKey, cloudName, folder }
}

/**
 * Uploads a file straight from the browser to Cloudinary.
 * @param {File} file
 * @param {object} signature from getSignature
 * @param {object} opts { resourceType: 'auto'|'image'|'video'|'raw', onProgress(0..1), signal }
 */
export async function uploadToCloudinary(file, signature, { resourceType = 'auto', onProgress, signal } = {}) {
  const form = new FormData();
  form.append('file', file);
  form.append('api_key', signature.apiKey);
  form.append('timestamp', signature.timestamp);
  form.append('signature', signature.signature);
  form.append('folder', signature.folder);

  // Plain axios (not `api`): the JWT must never be sent to Cloudinary.
  const { data } = await axios.post(
    `https://api.cloudinary.com/v1_1/${signature.cloudName}/${resourceType}/upload`,
    form,
    {
      signal,
      onUploadProgress: (e) => onProgress?.(e.total ? e.loaded / e.total : 0),
    }
  );
  return data;
}

/** Signs + uploads a single file (convenience for one-off uploads like covers). */
export async function uploadSingle(file, folder, opts) {
  const signature = await getSignature(folder);
  return uploadToCloudinary(file, signature, opts);
}

/** Runs async tasks with a concurrency limit. Never rejects; returns settled results. */
export async function runWithConcurrency(tasks, limit = 3) {
  const results = new Array(tasks.length);
  let cursor = 0;

  async function worker() {
    while (cursor < tasks.length) {
      const index = cursor;
      cursor += 1;
      try {
        results[index] = { status: 'fulfilled', value: await tasks[index]() };
      } catch (reason) {
        results[index] = { status: 'rejected', reason };
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
  return results;
}

/** Maps a Cloudinary upload response to our Media payload. */
// Photo formats browsers can't show (e.g. iPhone HEIC): Cloudinary serves them as JPG by changing the extension.
const NON_WEB_IMAGE = ['heic', 'heif', 'tif', 'tiff', 'bmp', 'psd'];

/** URL of an uploaded image that every browser can show (HEIC & co. → .jpg). */
export const webImageUrl = (result) =>
  NON_WEB_IMAGE.includes(String(result.format).toLowerCase()) ? result.secure_url.replace(/\.[a-z0-9]+$/i, '.jpg') : result.secure_url;

export function toMediaPayload(result, { category, resourceType, alt = '', ...extra }) {
  const convert = result.resource_type === 'image' && NON_WEB_IMAGE.includes(String(result.format).toLowerCase());
  return {
    url: convert ? result.secure_url.replace(/\.[a-z0-9]+$/i, '.jpg') : result.secure_url,
    publicId: result.public_id,
    resourceType: resourceType || (result.resource_type === 'video' && result.is_audio ? 'audio' : result.resource_type),
    category,
    alt,
    width: result.width ?? null,
    height: result.height ?? null,
    format: convert ? 'jpg' : (result.format ?? null),
    bytes: result.bytes ?? null,
    duration: result.duration ?? null,
    ...extra,
  };
}
