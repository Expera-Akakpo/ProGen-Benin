export type MediaCategory =
  | 'principale'
  | 'galerie'
  | 'video'
  | 'document'
  | 'autre';

export type MediaType = 'image' | 'video' | 'document';

export interface MediaItem {
  id: string;
  name: string;
  size: number;
  formattedSize: string;
  type: MediaType;
  mimeType: string;
  mediaCategory: MediaCategory;
  caption?: string;
  url: string; // Base64 Data URL, Object URL, or asset URL
  uploadedAt?: string;
}

export const ACCEPTED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

export const ACCEPTED_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.mp4',
  '.webm',
  '.pdf',
  '.doc',
  '.docx',
  '.xlsx',
];

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 Mo
export const MAX_FILES_COUNT = 20;

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return '0 Ko';
  if (bytes < 1024 * 1024) {
    const kb = (bytes / 1024).toFixed(0);
    return `${kb} Ko`;
  }
  const mb = (bytes / (1024 * 1024)).toFixed(1).replace('.', ',');
  return `${mb} Mo`;
}

export function detectMediaType(mimeType: string, filename: string): MediaType {
  const lowerName = filename.toLowerCase();
  if (mimeType.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/i.test(lowerName)) {
    return 'image';
  }
  if (mimeType.startsWith('video/') || /\.(mp4|webm)$/i.test(lowerName)) {
    return 'video';
  }
  return 'document';
}

export function defaultCategoryForType(type: MediaType, isFirstImage = false): MediaCategory {
  if (type === 'image') {
    return isFirstImage ? 'principale' : 'galerie';
  }
  if (type === 'video') {
    return 'video';
  }
  return 'document';
}
