import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PRIVATE_UPLOAD_ROOT = path.resolve(__dirname, '../../private_uploads');
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Inspects file magic bytes to verify genuine JPEG or PNG content (never trusts extension alone).
 */
export function detectImageTypeFromBuffer(buffer: Buffer): 'jpg' | 'png' | null {
  if (!buffer || buffer.length < 8) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  return null;
}

export function savePrivateImage(buffer: Buffer, subdir = 'cnic'): { relativePath: string; ext: 'jpg' | 'png' } {
  const ext = detectImageTypeFromBuffer(buffer);
  if (!ext) {
    throw new Error('Invalid image file content. Only genuine JPG or PNG files are allowed.');
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new Error('Image exceeds maximum allowed size of 5 MB.');
  }

  const targetDir = path.join(PRIVATE_UPLOAD_ROOT, subdir);
  fs.mkdirSync(targetDir, { recursive: true });
  const filename = `${crypto.randomUUID()}.${ext}`;
  const fullPath = path.join(targetDir, filename);
  fs.writeFileSync(fullPath, buffer);
  return { relativePath: `${subdir}/${filename}`, ext };
}

export function resolvePrivateImagePath(relativePath?: string | null): string | null {
  if (!relativePath) return null;
  const safeRel = relativePath.replace(/^(\.\.[/\\])+/, '');
  const full = path.resolve(PRIVATE_UPLOAD_ROOT, safeRel);
  if (!full.startsWith(PRIVATE_UPLOAD_ROOT)) return null;
  if (!fs.existsSync(full)) return null;
  return full;
}
