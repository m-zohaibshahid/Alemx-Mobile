/**
 * File icon variant used across the app for consistent document/video/icons.
 * See docs/file-icons.md for rules and usage.
 */

const VIDEO_EXT = new Set([
  'mp4', 'mov', 'avi', 'mkv', 'webm', 'm4v', '3gp', 'wmv', 'flv', 'mpeg', 'mpg',
]);
const IMAGE_EXT = new Set([
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'heic', 'bmp', 'svg',
]);
const DOCUMENT_EXT = new Set(['doc', 'docx', 'pdf']);

function extFromFileName(fileName?: string): string {
  if (!fileName) return '';
  const parts = fileName.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

/** Extract extension from URL path (e.g. .../file.mp4?query → mp4) */
function extFromFileUrl(fileUrl?: string): string {
  if (!fileUrl) return '';
  try {
    const path = fileUrl.split('?')[0].split('#')[0];
    const lastSegment = path.split('/').pop() ?? '';
    return extFromFileName(lastSegment);
  } catch {
    return '';
  }
}

function extFromMimeType(mimeType?: string): string {
  if (!mimeType) return '';
  const map: Record<string, string> = {
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'image/heic': 'heic',
    'video/mp4': 'mp4',
    'video/quicktime': 'mov',
    'video/x-msvideo': 'avi',
    'video/x-matroska': 'mkv',
    'video/webm': 'webm',
  };
  return map[mimeType.toLowerCase()] ?? mimeType.split('/').pop()?.toLowerCase() ?? '';
}

export type FileIconVariant = 'image' | 'video' | 'document' | 'document2';

export interface FileIconVariantOptions {
  fileName?: string;
  fileType?: string;
  mimeType?: string;
  mediaType?: 'photo' | 'video';
  /** Fallback for extension when fileName is truncated (e.g. from URL path) */
  fileUrl?: string;
}

/**
 * Returns which icon variant to show for a file.
 * - document: docx, doc, pdf → DocumentIcon (file-icon.svg)
 * - document2: other files → DocumentIcon2 (document-icon-2.svg) with bg #DB00A41A
 * - video: video extensions or mediaType 'video' → video icon
 * - image: image extensions → show thumbnail; callers use this to skip icon
 */
export function getFileIconVariant(options: FileIconVariantOptions): FileIconVariant {
  const { fileName, fileType, mimeType, mediaType, fileUrl } = options;
  const ext =
    extFromFileName(fileName) ||
    extFromFileUrl(fileUrl) ||
    (fileType?.toLowerCase().replace(/^\./, '')) ||
    extFromMimeType(mimeType);

  if (mediaType === 'video' || (ext && VIDEO_EXT.has(ext))) {
    return 'video';
  }
  if (ext && IMAGE_EXT.has(ext)) {
    return 'image';
  }
  if (ext && DOCUMENT_EXT.has(ext)) {
    return 'document';
  }
  return 'document2';
}
