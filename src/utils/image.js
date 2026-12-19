// Browser-only image upload helpers for admin product images.
// Not imported by Node unit tests.
import { IMAGE_ALLOWED_MIME_TYPES, MAX_IMAGE_FILE_SIZE } from './constants.js';

export function validateImageFile(file) {
  if (!file) return 'No file selected.';
  if (!IMAGE_ALLOWED_MIME_TYPES.includes(file.type)) {
    return 'Unsupported file type. Use PNG, JPEG, WebP, GIF or AVIF images.';
  }
  if (typeof file.size === 'number' && file.size > MAX_IMAGE_FILE_SIZE) {
    return 'Image is too large. Each file must be 5 MB or smaller.';
  }
  if (typeof file.size === 'number' && file.size === 0) {
    return 'The selected image file is empty.';
  }
  return '';
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('The selected image could not be read.'));
      reader.readAsDataURL(file);
    } catch {
      reject(new Error('The selected image could not be read.'));
    }
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    try {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('The selected file is not a readable image.'));
      img.src = src;
    } catch {
      reject(new Error('The selected file is not a readable image.'));
    }
  });
}

/**
 * Reads a local image file, downscales it to maxDimension on the longest side and resolves to a
 * compressed data URL. Rejects with a user-readable Error on failure.
 */
export async function compressImageFile(file, { maxDimension = 1200, quality = 0.8 } = {}) {
  const basicError = validateImageFile(file);
  if (basicError) throw new Error(basicError);

  const originalDataUrl = await readFileAsDataUrl(file);
  if (!originalDataUrl) throw new Error('The selected image could not be read.');

  const img = await loadImage(originalDataUrl);
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) throw new Error('The selected file is not a readable image.');

  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  try {
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available in this browser.');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (!dataUrl || !dataUrl.startsWith('data:image/jpeg')) {
      throw new Error('The image could not be compressed in this browser.');
    }
    return dataUrl;
  } catch (err) {
    if (err instanceof Error && err.message) throw err;
    throw new Error('The image could not be processed in this browser.');
  }
}
