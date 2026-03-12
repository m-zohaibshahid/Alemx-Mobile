import { Dimensions } from 'react-native';
import type { Asset } from 'react-native-image-picker';
import type { MediaFile } from 'types/form/adv-form';
import type { CommentMediaSendData, CommentsItemData, CommentPage, UploadMutation } from './comment-types';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import uploadMedia from 'services/upload/uploadMedia';

export const COMMENT_IMAGE_MAX_SIZE = 5 * 1024 * 1024;
export const COMMENT_VIDEO_MAX_SIZE = 25 * 1024 * 1024;
export const COMMENT_DOCUMENT_MAX_SIZE = 10 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/jpg'
];

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-matroska'
];

export const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/vnd.ms-powerpoint',
  'application/vnd.ms-excel',
  'application/msword'
];

export const screenHeight = Dimensions.get('window').height;
export const sheetHeight = screenHeight - 100;

const VIDEO_EXTENSIONS = ['.mp4', '.mov', '.webm', '.avi', '.mkv'];
const DOCUMENT_EXTENSIONS = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx'];

/** Infer comment media type from URL for handling tap: photo → view popup, video → reel/view, document → open URL */
export function getCommentMediaType(url: string | null): 'photo' | 'video' | 'document' {
  if (!url || typeof url !== 'string') return 'photo';
  const path = url.split('?')[0].toLowerCase();
  for (const ext of VIDEO_EXTENSIONS) {
    if (path.endsWith(ext)) return 'video';
  }
  for (const ext of DOCUMENT_EXTENSIONS) {
    if (path.endsWith(ext)) return 'document';
  }
  return 'photo';
}

type CommentMediaCategory = 'image' | 'video' | 'document';

function getCommentMediaCategory(type?: string | null): CommentMediaCategory | null {
  if (!type) return null;
  if (ALLOWED_IMAGE_TYPES.includes(type)) return 'image';
  if (ALLOWED_VIDEO_TYPES.includes(type)) return 'video';
  if (ALLOWED_DOCUMENT_TYPES.includes(type)) return 'document';
  return null;
}

export function buildSelectedMediaFile(asset?: Asset | null): CommentMediaSendData | null {
  if (!asset || !asset.uri) {
    return null;
  }

  const category = getCommentMediaCategory(asset.type);
  if (!category) {
    console.warn('[Comments] Unsupported attachment type:', asset?.type);
    return null;
  }

  const size = asset.fileSize ?? 0;
  let maxSize = Number.MAX_SAFE_INTEGER;
  if (category === 'image') {
    maxSize = COMMENT_IMAGE_MAX_SIZE;
  } else if (category === 'video') {
    maxSize = COMMENT_VIDEO_MAX_SIZE;
  } else if (category === 'document') {
    maxSize = COMMENT_DOCUMENT_MAX_SIZE;
  }

  if (size > maxSize) {
    console.warn('[Comments] Attachment too large for type:', {
      type: asset.type,
      size,
      maxSize
    });
    return null;
  }

  return {
    id: generateUniqueId(),
    uri: asset.uri,
    fileName: asset.fileName || '',
    fileSize: size,
    type: asset.type || '',
    width: asset.width || 0,
    height: asset.height || 0
  };
}

function buildCommentMediaFile(media: CommentMediaSendData | MediaFile) {
  return {
    uri: media.uri,
    fileName: media.fileName ?? '',
    fileSize: media.fileSize ?? 0,
    type: media.type ?? '',
    height: media.height,
    width: media.width
  };
}

function createImageUploadFormData(media: CommentMediaSendData | MediaFile) {
  const file = buildCommentMediaFile(media);
  const formData = new FormData();
  const fileWithName = {
    ...file,
    name: file.fileName
  };

  formData.append('image', fileWithName as unknown as Record<string, any>);

  return formData;
}

export async function uploadCommentMediaFile(
  media: CommentMediaSendData | MediaFile,
  uploadMutation?: UploadMutation
): Promise<number | null> {
  try {
    const file = buildCommentMediaFile(media);

    const response = await uploadMedia(
      {
        uri: file.uri,
        fileName: file.fileName,
        fileSize: file.fileSize,
        type: file.type,
        width: file.width,
        height: file.height
      },
      'comments',
      false,
      {}
    );

    if (response?.id) {
      return response.id;
    }

    return null;
  } catch (error) {
    // If upload via generic uploadMedia fails, just log and return null.
    console.error('❌ uploadCommentMediaFile error (uploadMedia failed):', error);
    return null;
  }
}

/** Normalize API value (string | string[] | { id, url }[] | null) to a single URL or null so we only show media when present. */
export function normalizeCommentMedia(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value === 'string') return value.trim() || null;
  if (Array.isArray(value) && value.length > 0) {
    const first = value[0];
    if (typeof first === 'string') return first.trim() || null;
    if (first && typeof first === 'object' && 'url' in first && typeof (first as { url: unknown }).url === 'string') {
      const url = (first as { url: string }).url.trim();
      return url || null;
    }
  }
  return null;
}

export function mapCommentResponseToItem(comment: any): CommentsItemData {
  return {
    id: comment.comment_id,
    comment_id: comment.comment_id,
    created_at: comment.created_at,
    comment_text: comment.comment_text,
    reply_count: comment.reply_count,
    user_id: comment.user_id,
    likes_count: comment.likes_count,
    user_photo: comment.user_photo || null,
    user_name: comment.user_name,
    nickname: comment.nickname,
    is_liked: comment.is_liked,
    username: comment.username,
    comment_media: normalizeCommentMedia(comment.comment_media),
    is_my_comment: comment.is_my_comment,
    mentions: comment.mentions
  };
}

export function buildCommentsStateFromPages(pages: CommentPage[] = []) {
  if (!Array.isArray(pages) || pages.length === 0) {
    return { total_comments: 0, comments: [] as CommentsItemData[] };
  }

  const comments = pages.flatMap(page =>
    (page.comments ?? []).map(mapCommentResponseToItem)
  );

  const totalComments = pages.reduce(
    (total, page) => total + (page.total_comments ?? 0),
    0
  );

  return { total_comments: totalComments, comments };
}

export function formatSortCommentsReels(type: string) {
  switch (type) {
    case 'hybrid':
      return 'relevant';
    case 'newest':
      return 'newest';
    case 'oldest':
      return 'oldest';
    default:
      return type;
  }
}

