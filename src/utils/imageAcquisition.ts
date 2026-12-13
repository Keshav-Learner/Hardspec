import type { AcquiredImage, ImageSourceKind } from '../types/hardware';

export const MAX_IMAGE_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_IMAGE_FILE_SIZE_LABEL = '10 MB';

export const SUPPORTED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const SUPPORTED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export const FILE_INPUT_ACCEPT =
  'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.');
  if (lastDot === -1) {
    return '';
  }
  return fileName.slice(lastDot).toLowerCase();
}

function normalizeMimeType(file: File): string {
  if (file.type) {
    const lower = file.type.toLowerCase();
    if (lower === 'image/jpg') {
      return 'image/jpeg';
    }
    return lower;
  }

  const ext = getFileExtension(file.name);
  if (ext === '.jpg' || ext === '.jpeg') {
    return 'image/jpeg';
  }
  if (ext === '.png') {
    return 'image/png';
  }
  if (ext === '.webp') {
    return 'image/webp';
  }
  return '';
}

export function validateImageFileMeta(
  file: File,
  maxBytes: number = MAX_IMAGE_FILE_SIZE_BYTES,
): { valid: true; normalizedMimeType: string } | { valid: false; error: string } {
  if (file.size <= 0) {
    return {
      valid: false,
      error: `"${file.name}" is empty (0 bytes). Select a valid JPG, PNG, or WebP photograph.`,
    };
  }

  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `"${file.name}" is ${formatFileSize(file.size)}, which exceeds the ${MAX_IMAGE_FILE_SIZE_LABEL} limit. Please choose a smaller image.`,
    };
  }

  const normalizedMime = normalizeMimeType(file);
  const ext = getFileExtension(file.name);

  const isAllowedMime = (SUPPORTED_IMAGE_MIME_TYPES as readonly string[]).includes(
    normalizedMime,
  );
  const isAllowedExtension =
    ext === '' || (SUPPORTED_IMAGE_EXTENSIONS as readonly string[]).includes(ext);

  if (!isAllowedMime || !isAllowedExtension) {
    const detectedLabel = file.type || ext || 'unknown type';
    return {
      valid: false,
      error: `Unsupported format (${detectedLabel}). HardSpec accepts JPG, PNG, and WebP photographs.`,
    };
  }

  return { valid: true, normalizedMimeType: normalizedMime };
}

async function verifyImageMagicBytes(file: File): Promise<string | null> {
  if (typeof file.slice !== 'function') {
    return null;
  }

  const headerSlice = file.slice(0, 12);
  const buffer = await headerSlice.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (bytes.length < 12) {
    throw new Error(
      `"${file.name}" is too small or truncated to be a valid JPG, PNG, or WebP image.`,
    );
  }

  // JPEG: FF D8 FF
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (isJpeg) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  if (isPng) {
    return 'image/png';
  }

  // WebP: "RIFF" .... "WEBP"
  const isWebp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;
  if (isWebp) {
    return 'image/webp';
  }

  throw new Error(
    `"${file.name}" does not contain valid JPG, PNG, or WebP image data.`,
  );
}

function decodeImageDimensions(
  objectUrl: string,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    let settled = false;

    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
    };

    img.onload = async () => {
      if (settled) return;
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        settled = true;
        cleanup();
        reject(new Error('The selected image could not be decoded. It may be corrupted.'));
        return;
      }

      if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
        settled = true;
        cleanup();
        reject(new Error('The selected image has invalid dimensions and cannot be previewed.'));
        return;
      }

      settled = true;
      cleanup();
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };

    img.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('The selected image could not be read. It may be corrupted or unsupported.'));
    };

    img.src = objectUrl;
  });
}

function generateAcquisitionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `img-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function loadAndValidateImageFile(
  file: File,
  source: Extract<ImageSourceKind, 'upload' | 'drop'>,
): Promise<AcquiredImage> {
  const metaCheck = validateImageFileMeta(file);
  if (!metaCheck.valid) {
    throw new Error(metaCheck.error);
  }

  const detectedMime = await verifyImageMagicBytes(file);
  const finalMime = detectedMime ?? metaCheck.normalizedMimeType;

  const objectUrl = URL.createObjectURL(file);

  try {
    const { width, height } = await decodeImageDimensions(objectUrl);

    return {
      id: generateAcquisitionId(),
      source,
      objectUrl,
      fileName: file.name,
      mimeType: finalMime,
      sizeBytes: file.size,
      width,
      height,
      capturedAtIso: new Date().toISOString(),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string = 'image/jpeg',
  quality: number = 0.92,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob && blob.size > 0) {
          resolve(blob);
          return;
        }
        // Fallback to PNG if JPEG encoding returned null
        if (mimeType !== 'image/png') {
          canvas.toBlob(
            (fallbackBlob) => {
              if (fallbackBlob && fallbackBlob.size > 0) {
                resolve(fallbackBlob);
              } else {
                reject(new Error('Unable to encode captured camera frame.'));
              }
            },
            'image/png',
          );
          return;
        }
        reject(new Error('Unable to encode captured camera frame.'));
      },
      mimeType,
      quality,
    );
  });
}

export async function captureFrameFromVideo(
  video: HTMLVideoElement,
): Promise<AcquiredImage> {
  const width = video.videoWidth;
  const height = video.videoHeight;

  if (!width || !height) {
    throw new Error('Camera stream is not ready yet. Wait a moment and try capturing again.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image capture context in this browser.');
  }

  ctx.drawImage(video, 0, 0, width, height);

  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
  if (blob.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    throw new Error(
      `Captured photograph (${formatFileSize(blob.size)}) exceeds the ${MAX_IMAGE_FILE_SIZE_LABEL} limit.`,
    );
  }

  const extension = blob.type === 'image/png' ? 'png' : 'jpg';
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    '-',
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0'),
  ].join('');

  const objectUrl = URL.createObjectURL(blob);

  return {
    id: generateAcquisitionId(),
    source: 'camera',
    objectUrl,
    fileName: `hardspec-capture-${stamp}.${extension}`,
    mimeType: blob.type || 'image/jpeg',
    sizeBytes: blob.size,
    width,
    height,
    capturedAtIso: now.toISOString(),
  };
}

export function stopMediaStream(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {
      // Ignore already-stopped track cleanup failures
    }
  }
}

export function isCameraEnvironmentSupported(): {
  supported: boolean;
  reason?: string;
} {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { supported: false, reason: 'Camera access is unavailable in this environment.' };
  }

  if (!window.isSecureContext) {
    return {
      supported: false,
      reason:
        'Browser camera access requires HTTPS or localhost. Use image upload instead on this connection.',
    };
  }

  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    return {
      supported: false,
      reason:
        'This browser does not support camera capture via MediaDevices. You can upload a photograph from your device instead.',
    };
  }

  return { supported: true };
}

export function getCameraErrorMessage(error: unknown): string {
  if (error instanceof DOMException || (error && typeof error === 'object' && 'name' in error)) {
    const errName = (error as { name: string }).name;
    switch (errName) {
      case 'NotAllowedError':
      case 'PermissionDeniedError':
        return 'Camera permission was denied. Allow camera access in your browser site settings and retry, or upload a photo instead.';
      case 'NotFoundError':
      case 'DevicesNotFoundError':
        return 'No camera was found on this device. Connect a webcam or upload a saved hardware photograph.';
      case 'NotReadableError':
      case 'TrackStartError':
        return 'The camera is currently in use by another application or could not be started. Close other camera apps or upload a photo.';
      case 'OverconstrainedError':
      case 'ConstraintNotSatisfiedError':
        return 'The connected camera does not match the requested video settings.';
      case 'SecurityError':
        return 'Camera access is blocked by browser security policy or frame permissions. Use image upload instead.';
      case 'AbortError':
        return 'Camera initialization was interrupted before the stream became ready.';
      default:
        break;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Unable to access the camera. Please check your device permissions or upload an image file.';
}
