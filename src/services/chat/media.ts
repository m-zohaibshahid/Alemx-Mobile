import chatClient from './client';
import { ChatConfig } from './config';
import RNFS from 'react-native-fs';
import { Platform } from 'react-native';
import { createThumbnail } from 'react-native-create-thumbnail';
import { Blurhash } from 'react-native-blurhash';


// Types
export interface Media {
  id: string;
  url: string;
  type: 'image' | 'video' | 'audio' | 'file';
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  width?: number;
  height?: number;
  duration?: number;
  thumbnailUrl?: string;
  createdAt: string;
  [key: string]: any;
}

export interface GetPresignedUrlRequest {
  file_type: string;
  mime_type: string;
  file_size: number;
  filename: string;
}

export interface PresignedUrlResponse {
  success: boolean;
  data: {
    upload_url: string;
    fields: {
      key: string;
      'Content-Type': string;
      acl: string;
      policy: string;
      'x-amz-algorithm': string;
      'x-amz-credential': string;
      'x-amz-date': string;
      'x-amz-signature': string;
    };
    key: string;
    file_url: string;
  };
}

export interface RegisterMediaRequest {
  storage_key: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  width?: number;
  height?: number;
  /** Video duration in seconds; null when duration is 0 or unknown */
  duration_seconds?: number | null;
  metadata?: Record<string, any>;
  /** Optional thumbnail URL for video media (uploaded separately). */
  thumbnail_url?: string;
}

export interface RegisterMediaResponse {
  success: boolean;
  media?: {
    id: string;
    url: string;
    mime_type: string;
    size_bytes: number;
    width?: number;
    height?: number;
    duration_seconds?: number;
    created_at: string;
  };
  message?: string;
}

export interface LocalMediaItem {
  uri: string;
  type: 'image' | 'video' | 'audio' | 'file';
  mimeType: string;
  fileName: string;
  fileSize: number;
  width?: number;
  height?: number;
  duration?: number;
}

export type UploadProgressCallback = (progress: number) => void;

const THUMBNAIL_TIMESTAMP_MS = 1000;

/**
 * Generate a thumbnail image from a local video file.
 * Used when uploading video so the thumbnail can be sent to the media API instead of generating from remote URL.
 */
export async function createVideoThumbnailFromLocal(
  videoUri: string
): Promise<{ path: string; size: number }> {
  try {
    let workingPath = videoUri;
    const result = await createThumbnail({
      url: workingPath, 
      timeStamp: THUMBNAIL_TIMESTAMP_MS,
      format: 'jpeg',
    });
    let thumbPath = result.path;
    let size = 0;
    try {
      const stat = await RNFS.stat(thumbPath);
      size = Number(stat.size);
    } catch (e) {
      console.warn('Failed to get thumbnail size, defaulting to 1KB', e);
      size = 1024;
    }
    return { path: thumbPath, size };
  } catch (error) {
    console.error('Thumbnail creation failed:', error);
    throw error;
  }
}

/**
 * Get a presigned URL for uploading media to S3
 */
export async function getPresignedUrl(
  request: GetPresignedUrlRequest
): Promise<PresignedUrlResponse> {
  try {
    console.log('🔑 [getPresigne  dUrl] Request payload:', JSON.stringify(request, null, 2));
    console.log('🔑 [getPresignedUrl] Endpoint:', ChatConfig.getPresignedUrl);

    const response = await chatClient.post<PresignedUrlResponse>(
      ChatConfig.getPresignedUrl,
      request
    );

    console.log('🔑 [getPresignedUrl] Response status:', response.status);
    console.log('🔑 [getPresignedUrl] Response data:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error: any) {
    console.error('❌ [getPresignedUrl] Error:', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      responseData: error.response?.data,
      requestPayload: request,
      endpoint: ChatConfig.getPresignedUrl,
    });
    throw error;
  }
}

/**
 * Upload file to S3 using the presigned URL.
 * When onProgress is provided, uses XMLHttpRequest to report upload progress (0-1).
 * Otherwise uses fetch (no progress events).
 */
export async function uploadToS3(
  uploadUrl: string,
  fields: PresignedUrlResponse['data']['fields'],
  fileUri: string,
  mimeType: string,
  onProgress?: (progress: number) => void
): Promise<boolean> {
  try {
    console.log('☁️ [uploadToS3] Starting S3 upload...');
    // Normalize the file URI (iOS ph://: use video API for video, image API otherwise)
    let normalizedUri = fileUri;
    if (Platform.OS === 'ios' && fileUri?.startsWith('ph://')) {
      const tempPath = `${RNFS.TemporaryDirectoryPath}/${Date.now()}_upload_temp`;
      if (mimeType.startsWith('video/')) {
        await RNFS.copyAssetsVideoIOS(fileUri, tempPath);
      } else {
        await RNFS.copyAssetsFileIOS(fileUri, tempPath, 0, 0);
      }
      normalizedUri = `file://${tempPath}`;
    } else if (!fileUri?.startsWith('file://') && !fileUri?.startsWith('content://')) {
      normalizedUri = `file://${fileUri}`;
    }

    const formData = new FormData();
    Object.entries(fields).forEach(([key, value]) => {
      formData.append(key, value);
    });

    const isContentUri = normalizedUri?.startsWith('content://');
    if (!isContentUri) {
      const filePath = normalizedUri.replace('file://', '');
      const fileExists = await RNFS.exists(filePath);
      if (!fileExists) {
        console.error('❌ [uploadToS3] File does not exist:', filePath);
        throw new Error('File does not exist');
      }
    } else {
      console.log('☁️ [uploadToS3] Using content:// URI (Android) – skipping RNFS exists check');
    }

    const fileName = fields?.key?.split('/').pop() || 'file';
    formData.append('file', {
      uri: normalizedUri,
      type: mimeType,
      name: fileName,
    } as any);
    onProgress?.(0.01);

    if (onProgress) {
      const xhr = new XMLHttpRequest();
      const uploadPromise = new Promise<void>((resolve, reject) => {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable && event.total > 0) {
            onProgress(event.loaded / event.total);
          }
        });
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`S3 upload failed: ${xhr.status}`));
          }
        });
        xhr.addEventListener('error', () => reject(new Error('Network error during S3 upload')));
        xhr.addEventListener('abort', () => reject(new Error('Upload aborted')));
        xhr.open('POST', uploadUrl);
        xhr.send(formData);
      });
      await uploadPromise;
    } else {
      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ [uploadToS3] S3 upload failed:', { status: response.status, errorText });
        throw new Error(`S3 upload failed: ${response.status}`);
      }
    }

    console.log('✅ [uploadToS3] File uploaded to S3 successfully');
    return true;
  } catch (error: any) {
    console.error('❌ [uploadToS3] Error:', {
      message: error.message,
      fileUri: fileUri,
      mimeType: mimeType,
    });
    throw error;
  }
}

/**
 * Register uploaded media with the backend
 * Step 3 of the upload flow
 */
export async function registerMedia(
  request: RegisterMediaRequest
): Promise<RegisterMediaResponse> {
  try {
    console.log('📝 [registerMedia] Request payload:', JSON.stringify(request, null, 2));
    console.log('📝 [registerMedia] Endpoint:', ChatConfig.registerMedia);

    const response = await chatClient.post<RegisterMediaResponse>(
      ChatConfig.registerMedia,
      request
    );

    console.log('📝 [registerMedia] Response status:', response.status);
    console.log('📝 [registerMedia] Response data:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error: any) {
    console.error('❌ [registerMedia] Error:', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      responseData: error.response?.data,
      requestPayload: request,
      endpoint: ChatConfig.registerMedia,
    });
    throw error;
  }
}

export interface PendingMediaUpload {
  localItem: LocalMediaItem;
  storageKey: string;
  fileUrl: string;
  /** Thumbnail URL (for video uploads; thumbnail is uploaded from local file). */
  thumbnailUrl?: string;
  /** When set, media was already created (e.g. via multipart complete with create_media); skip registerMedia. */
  mediaId?: string;
}

/** Use multipart (chunked) upload when file size >= this (10 MB). */
export const MULTIPART_THRESHOLD_BYTES = 15 * 1024 * 1024;

/** Multipart init request (large file upload). */
export interface MultipartInitRequest {
  file_type: string;
  mime_type: string;
  file_size: number;
  filename: string;
}

export interface MultipartInitResponse {
  success: boolean;
  data: {
    upload_id: string;
    key: string;
    file_url: string;
    part_size: number;
    total_parts: number;
  };
}

export interface MultipartPresignedPartsRequest {
  upload_id: string;
  key: string;
  part_numbers: number[];
}

export interface MultipartPresignedPart {
  part_number: number;
  upload_url: string;
}

export interface MultipartPresignedPartsResponse {
  success: boolean;
  data: { parts: MultipartPresignedPart[] };
}

export interface MultipartPartInfo {
  part_number: number;
  etag: string;
  size?: number;
}

export interface MultipartPartsResponse {
  success: boolean;
  data: { parts: MultipartPartInfo[] };
}

export interface MultipartCompletePart {
  part_number: number;
  etag: string;
}

export interface MultipartCompleteRequest {
  upload_id: string;
  key: string;
  parts: MultipartCompletePart[];
  create_media?: boolean;
  mime_type?: string;
  size_bytes?: number;
  metadata?: Record<string, any>;
}

export interface MultipartCompleteResponse {
  success: boolean;
  data: { key: string; file_url: string };
  media?: {
    id: string;
    url: string;
    storage_key: string;
    mime_type: string;
    size_bytes: number;
    metadata?: Record<string, any>;
  };
}

/**
 * Initiate multipart upload (large files).
 */
export async function multipartInit(request: MultipartInitRequest): Promise<MultipartInitResponse['data']> {
  const response = await chatClient.post<MultipartInitResponse>(ChatConfig.multipartInit, request);
  const data = response.data;
  if (!data?.success || !data?.data) {
    throw new Error('Multipart init failed');
  }
  return data.data;
}

/**
 * Get presigned URLs for multipart part uploads.
 */
export async function getMultipartPresignedParts(
  request: MultipartPresignedPartsRequest
): Promise<MultipartPresignedPart[]> {
  const response = await chatClient.post<MultipartPresignedPartsResponse>(
    ChatConfig.multipartPresignedParts,
    request
  );
  const data = response.data;
  if (!data?.success || !Array.isArray(data?.data?.parts)) {
    throw new Error('Multipart presigned parts failed');
  }
  return data.data.parts;
}

/**
 * Get already-uploaded parts (for resume).
 */
export async function getMultipartParts(uploadId: string, key: string): Promise<MultipartPartInfo[]> {
  const response = await chatClient.get<MultipartPartsResponse>(ChatConfig.multipartParts, {
    params: { upload_id: uploadId, key },
  });
  const data = response.data;
  if (!data?.success || !Array.isArray(data?.data?.parts)) {
    return [];
  }
  return data.data.parts;
}

/**
 * Complete multipart upload; optionally create media record.
 */
export async function multipartComplete(
  request: MultipartCompleteRequest
): Promise<MultipartCompleteResponse> {
  const response = await chatClient.post<MultipartCompleteResponse>(ChatConfig.multipartComplete, request);
  return response.data;
}

/**
 * Get actual file size from URI.
 * For iOS ph:// URIs, pass mimeType so video uses copyAssetsVideoIOS and images use copyAssetsFileIOS.
 */
async function getActualFileSize(fileUri: string, mimeType?: string): Promise<number> {
  try {
    if (fileUri?.startsWith('content://')) {
      return 0;
    }

    let normalizedUri = fileUri;

    if (Platform.OS === 'ios' && fileUri?.startsWith('ph://')) {
      const tempPath = `${RNFS.TemporaryDirectoryPath}/${Date.now()}_size_check`;
      if (mimeType?.startsWith('video/')) {
        await RNFS.copyAssetsVideoIOS(fileUri, tempPath);
      } else {
        await RNFS.copyAssetsFileIOS(fileUri, tempPath, 0, 0);
      }
      const stats = await RNFS.stat(tempPath);
      try {
        await RNFS.unlink(tempPath);
      } catch (e) {
      }
      return stats.size;
    }

    if (!fileUri?.startsWith('file://')) {
      normalizedUri = `file://${fileUri}`;
    }

    const filePath = normalizedUri.replace('file://', '');
    const stats = await RNFS.stat(filePath);
    return stats.size;
  } catch (error) {
    console.warn('Could not get file size:', error);
    return 0;
  }
}

export const getMimeTypeFromFilename = (filename: any) => {
  const ext = filename?.split('.')?.pop()?.toLowerCase();

  const mimeMap: Record<string, string> = {
    // Images
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif',
    doc: 'application/msword',
    // Documents
    pdf: 'application/pdf',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    
    // Videos
    mp4: 'video/mp4',
    
    // Audio - Supported formats: MP3, WAV, OGG, WebM, AAC (max 50MB)
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    ogg: 'audio/ogg',
    oga: 'audio/ogg',
    webm:'audio/webm',
    aac: 'audio/aac',
    m4a: 'audio/aac', 
  };

  return mimeMap[ext];
};


/**
 * Read a chunk of a file and return as a Blob for PUT upload (S3 expects raw bytes).
 */
async function readFileChunkAsBlob(filePath: string, position: number, length: number): Promise<Blob> {
  const base64 = await RNFS.read(filePath, length, position, 'base64');
  let binaryString: string;
  if (typeof global.atob === 'function') {
    binaryString = global.atob(base64);
  } else if (typeof Buffer !== 'undefined') {
    binaryString = Buffer.from(base64, 'base64').toString('binary');
  } else {
    throw new Error('No base64 decode available (atob or Buffer)');
  }
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes as any]);
}

/**
 * Upload a single part to S3 via presigned PUT; return ETag from response.
 */
async function uploadPartToS3(uploadUrl: string, body: Blob): Promise<string> {
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    body,
    headers: { 'Content-Type': 'application/octet-stream' },
  });
  if (!response.ok) {
    throw new Error(`Part upload failed: ${response.status}`);
  }
  const etag = response.headers.get('ETag') || response.headers.get('etag');
  if (!etag) {
    throw new Error('Part upload response missing ETag');
  }
  return etag.trim();
}

/**
 * Multipart (chunked) upload for large files (e.g. >= 10 MB).
 * Uses init -> presigned parts -> PUT each part -> complete (with optional create_media).
 */
export async function uploadMediaToS3Multipart(
  mediaItem: LocalMediaItem,
  onProgress?: UploadProgressCallback,
  onPresigned?: (data: { storageKey: string; fileUrl: string }) => void
): Promise<PendingMediaUpload> {
  const mimeType =
    mediaItem.mimeType?.includes('/')
      ? mediaItem.mimeType
      : getMimeTypeFromFilename(mediaItem.fileName);
  let fileSize = mediaItem.fileSize;
  if (!fileSize || fileSize === 0) {
    fileSize = await getActualFileSize(mediaItem.uri, mimeType);
  }
  if (!fileSize || fileSize === 0) {
    throw new Error('Could not determine file size for multipart upload');
  }

  let normalizedUri = mediaItem.uri;
 
  const filePath = normalizedUri.replace('file://', '');

  onProgress?.(0.02);

  let thumbnailUrl: string | undefined;
  if (mediaItem.type === 'video') {
    try {
      const thumb = await createVideoThumbnailFromLocal(normalizedUri);
      const thumbUri = thumb.path.startsWith('file://') ? thumb.path : `file://${thumb.path}`;
      const thumbPresigned = await getPresignedUrl({
        file_type: 'images',
        mime_type: 'image/jpeg',
        file_size: thumb.size || 1024,
        filename: `thumb_${Date.now()}.jpg`,
      });
      if (thumbPresigned.success && thumbPresigned.data) {
        await uploadToS3(
          thumbPresigned.data.upload_url,
          thumbPresigned.data.fields,
          thumbUri,
          'image/jpeg'
        );
        thumbnailUrl = thumbPresigned.data.file_url;
      }
    } catch (e) {
      console.warn('Video thumbnail failed for multipart upload', e);
    }
    onProgress?.(0.05);
  }

  const fileTypeCategory = getMediaTypeFromMimeType(mimeType);
  const initData = await multipartInit({
    file_type: fileTypeCategory,
    mime_type: mimeType,
    file_size: fileSize,
    filename: mediaItem.fileName,
  });

  const { upload_id, key, file_url, part_size, total_parts } = initData;
  onPresigned?.({ storageKey: key, fileUrl: file_url });
  onProgress?.(0.08);

  let existingParts: MultipartPartInfo[] = [];
  try {
    existingParts = await getMultipartParts(upload_id, key);
  } catch {
    // Resume not supported or no parts yet
  }

  const uploadedPartNumbers = new Set(existingParts.map((p) => p.part_number));
  const partNumbersToUpload = [];
  for (let i = 1; i <= total_parts; i++) {
    if (!uploadedPartNumbers.has(i)) partNumbersToUpload.push(i);
  }

  const partsForComplete: MultipartCompletePart[] = existingParts.map((p) => ({
    part_number: p.part_number,
    etag: p.etag,
  }));

  if (partNumbersToUpload.length > 0) {
    const presignedParts = await getMultipartPresignedParts({
      upload_id,
      key,
      part_numbers: partNumbersToUpload,
    });

    for (let i = 0; i < presignedParts.length; i++) {
      const { part_number, upload_url } = presignedParts[i];
      const position = (part_number - 1) * part_size;
      const length = part_number === total_parts ? fileSize - position : part_size;
      const chunk = await readFileChunkAsBlob(filePath, position, length);
      const etag = await uploadPartToS3(upload_url, chunk);
      partsForComplete.push({ part_number, etag });
      partsForComplete.sort((a, b) => a.part_number - b.part_number);
      const uploadedSoFar = partsForComplete.length;
      onProgress?.(0.08 + (0.82 * uploadedSoFar) / total_parts);
    }
  }

  onProgress?.(0.9);

  const metadata: Record<string, any> = {};
  if (mediaItem.fileName) metadata.file_name = mediaItem.fileName;
  if (thumbnailUrl) metadata.thumbnail_uri = thumbnailUrl;
  // When duration is 0, send null; otherwise send the value
  metadata.duration_seconds = mediaItem.duration != null && mediaItem.duration > 0 ? mediaItem.duration : null;
  metadata.size_bytes = fileSize;

  onProgress?.(0.99);
  const completeResponse = await multipartComplete({
    upload_id,
    key,
    parts: partsForComplete,
    create_media: true,
    mime_type: mimeType,
    size_bytes: fileSize,
    metadata,
  });

  const fileUrl = completeResponse.data?.file_url ?? file_url;
  const mediaId = completeResponse.media?.id;

  return {
    localItem: { ...mediaItem, fileSize },
    storageKey: key,
    fileUrl,
    ...(thumbnailUrl != null && { thumbnailUrl }),
    ...(mediaId != null && { mediaId }),
  };
}

/**
 * Upload media to S3
 * @param mediaItem - Local media item to upload
 * @param onProgress - Optional progress callback
 * @returns Pending upload info for later registration
 */
export async function uploadMediaToS3(
  mediaItem: LocalMediaItem,
  onProgress?: UploadProgressCallback,
  onPresigned?: (data: { storageKey: string; fileUrl: string }) => void
): Promise<PendingMediaUpload> {
  try {
    console.log('📤 Starting media upload to S3:', mediaItem);
    const mimeType =
      mediaItem.mimeType?.includes('/')
        ? mediaItem.mimeType
        : getMimeTypeFromFilename(mediaItem.fileName);

    let fileSize = mediaItem.fileSize;
    if (!fileSize || fileSize === 0) {
      fileSize = await getActualFileSize(mediaItem.uri, mimeType);
      console.log('📏 Actual file size:', fileSize);
    }
    if (!fileSize || fileSize === 0) {
      if (mediaItem.uri?.startsWith('content://')) {
        const fileTypeCategory = getMediaTypeFromMimeType(mimeType);
        fileSize = fileTypeCategory === 'videos' ? 10 * 1024 * 1024 : 1024 * 1024;
      } else {
        throw new Error('Could not determine file size');
      }
    }
    
    if (fileSize >= MULTIPART_THRESHOLD_BYTES && !mediaItem.uri.startsWith('content://')) {
      return uploadMediaToS3Multipart(mediaItem, onProgress, onPresigned);
    }

    // For iOS video with ph://, copy to temp once and use for both thumbnail and upload
    let uploadUri = mediaItem.uri;
    if (Platform.OS === 'ios' && mediaItem.uri?.startsWith('ph://') && mediaItem.type === 'video') {
      const tempPath = `${RNFS.TemporaryDirectoryPath}/${Date.now()}_video_upload`;
      await RNFS.copyAssetsVideoIOS(mediaItem.uri, tempPath);
      uploadUri = `file://${tempPath}`;
    }
    

    const fileTypeCategory = getMediaTypeFromMimeType(mimeType);

    let thumbnailUrl: string | undefined;

    if (mediaItem.type === 'video') {
      try {
        console.log('🖼️ Generating thumbnail from local video...');
        const thumb = await createVideoThumbnailFromLocal(uploadUri);
        const thumbUri = thumb.path.startsWith('file://') ? thumb.path : `file://${thumb.path}`;
        const thumbSize = thumb.size || 1024;
        const thumbFilename = `thumb_${Date.now()}.jpg`;
        const thumbPresigned = await getPresignedUrl({
          file_type: 'images',
          mime_type: 'image/jpeg',
          file_size: thumbSize,
          filename: thumbFilename,
        });
        if (thumbPresigned.success && thumbPresigned.data) {
          await uploadToS3(
            thumbPresigned.data.upload_url,
            thumbPresigned.data.fields,
            thumbUri,
            'image/jpeg'
          );
          thumbnailUrl = thumbPresigned.data.file_url;
          console.log('✅ Thumbnail uploaded:', thumbnailUrl);
        }
      } catch (thumbErr) {
        console.warn('⚠️ Video thumbnail generation/upload failed, continuing without thumbnail:', thumbErr);
      }
    }
    const presignedResponse = await getPresignedUrl({
      file_type: getMediaTypeFromMimeType(mimeType),
      mime_type: mimeType,
      file_size: fileSize,
      filename: mediaItem.fileName,
    });
    let hash: string | undefined;
     if(mediaItem.type === 'image') {
       hash = await Blurhash.encode(uploadUri,4, 3) as string;
      console.log(hash,'hash=======');
    }

    if (!presignedResponse.success || !presignedResponse.data) {
      console.error('❌ Presigned URL response:', presignedResponse);
      throw new Error('Failed to get presigned URL');
    }

    console.log('✅ Got presigned URL');

    onPresigned?.({
      storageKey: presignedResponse.data.key,
      fileUrl: presignedResponse.data.file_url,
    });

    const s3ProgressCallback =
      onProgress && mediaItem.type === 'video'
        ? (progress: number) => onProgress(0.15 + 0.75 * progress)
        : onProgress
          ? (progress: number) => onProgress(0.9 * progress)
          : undefined;
    await uploadToS3(
      presignedResponse.data.upload_url,
      presignedResponse.data.fields,
      uploadUri,
      mimeType,
      s3ProgressCallback
    );
    onProgress?.(0.9);

    return {
      localItem: { ...mediaItem, fileSize },
      storageKey: presignedResponse.data.key,
      fileUrl: presignedResponse.data.file_url,
      ...(hash != null && { hash }),
      ...(thumbnailUrl != null && { thumbnailUrl }),
    };
  } catch (error) {
    console.error('❌ Media upload to S3 failed:', error);
    throw error;
  }
}

/**
 * Register media with backend
 * @param pendingUpload - Pending upload info from uploadMediaToS3
 * @returns Media ID and URL
 */
export async function registerPendingMedia(
  pendingUpload: PendingMediaUpload
): Promise<{ mediaId: string; url: string }> {
  if (pendingUpload.mediaId != null && pendingUpload.mediaId !== '') {
    return { mediaId: pendingUpload.mediaId, url: pendingUpload.fileUrl };
  }

  try {
    const isImageOrVideo = pendingUpload.localItem.type === 'image' || pendingUpload.localItem.type === 'video';
    const fallbackWidth = 1080;
    const fallbackHeight = 1920;
    const width = isImageOrVideo && (!pendingUpload.localItem.width || pendingUpload.localItem.width <= 0) ? fallbackWidth : pendingUpload.localItem.width;
    const height = isImageOrVideo && (!pendingUpload.localItem.height || pendingUpload.localItem.height <= 0) ? fallbackHeight : pendingUpload.localItem.height;
    const metadata: Record<string, any> = {};
    if (pendingUpload.localItem.fileName) metadata.file_name = pendingUpload.localItem.fileName;
    if (pendingUpload.thumbnailUrl) metadata.thumbnail_uri = pendingUpload.thumbnailUrl;
    if (pendingUpload?.hash) metadata.blurhash = pendingUpload?.hash;
    metadata.size_bytes = pendingUpload.localItem.fileSize;

    const registerPayload: RegisterMediaRequest = {
      storage_key: pendingUpload.storageKey,
      url: pendingUpload.fileUrl,
      mime_type: pendingUpload.localItem.mimeType,
      size_bytes: pendingUpload.localItem.fileSize,
      width,
      height,
      // When duration is 0 sec, send null for media
      duration_seconds: pendingUpload.localItem.duration != null && pendingUpload.localItem.duration > 0 ? pendingUpload.localItem.duration : null,
      metadata,
    };
    if (pendingUpload.thumbnailUrl != null) {
      registerPayload.thumbnail_url = pendingUpload.thumbnailUrl;
    }
    const registerResponse = await registerMedia(registerPayload);

    if (!registerResponse.success || !registerResponse.media) {
      throw new Error(registerResponse.message || 'Failed to register media');
    }


    return {
      mediaId: registerResponse.media.id,
      url: registerResponse.media.url,
    };
  } catch (error) {
    console.error('❌ Media registration failed:', error);
    throw error;
  }
}

/**
 * Complete media upload flow (convenience function)
 * @param mediaItem - Local media item to upload
 * @param onProgress - Optional progress callback
 * @returns Media ID for use in messages
 */
export async function uploadMediaComplete(
  mediaItem: LocalMediaItem,
  onProgress?: UploadProgressCallback
): Promise<{ mediaId: string; url: string }> {
  const pendingUpload = await uploadMediaToS3(mediaItem);
  const result = await registerPendingMedia(pendingUpload);

  return result;
}

/**
 * Upload multiple media items to S3 (without registration)
 * @param mediaItems - Array of local media items
 * @param onProgress - Optional progress callback (receives overall progress 0-1)
 * @returns Array of pending uploads
 */
export async function uploadMultipleMediaToS3(
  mediaItems: LocalMediaItem[],
  onProgress?: UploadProgressCallback,
  onPresigned?: (index: number, data: { storageKey: string; fileUrl: string }) => void
): Promise<PendingMediaUpload[]> {
  const totalItems = mediaItems.length;
  const progressMap = new Map<number, number>();

  const updateOverallProgress = () => {
    if (!onProgress) return;
    let totalProgress = 0;
    progressMap.forEach((progress) => {
      totalProgress += progress;
    });
    onProgress(totalProgress / totalItems);
  };

  const uploadPromises = mediaItems.map(async (item, index) => {
    progressMap.set(index, 0);

    const result = await uploadMediaToS3(
      item,
      (progress) => {
      progressMap.set(index, progress);
      updateOverallProgress();
      },
      (data) => {
        onPresigned?.(index, data);
      }
    );

    return result;
  });

  return Promise.all(uploadPromises);
}

/**
  * Register multiple pending media uploads
 * @param pendingUploads - Array of pending uploads from uploadMultipleMediaToS3
 * @returns Array of media IDs and URLs
 */
export async function registerMultiplePendingMedia(
  pendingUploads: PendingMediaUpload[]
): Promise<{ mediaId: string; url: string }[]> {
  const registerPromises = pendingUploads.map(pendingUpload =>
    registerPendingMedia(pendingUpload)
  );

  return Promise.all(registerPromises);
}

/**
 * Upload multiple media items (complete flow - convenience function)
 * @param mediaItems - Array of local media items
 * @param onProgress - Optional progress callback (receives overall progress 0-1)
 * @returns Array of media IDs
 */
export async function uploadMultipleMedia(
  mediaItems: LocalMediaItem[],
  onProgress?: UploadProgressCallback
): Promise<{ mediaId: string; url: string }[]> {
  const totalItems = mediaItems.length;
  const progressMap = new Map<number, number>();

  const updateOverallProgress = () => {
    if (!onProgress) return;
    let totalProgress = 0;
    progressMap.forEach((progress) => {
      totalProgress += progress;
    });
    onProgress(totalProgress / totalItems);
  };

  const uploadPromises = mediaItems.map(async (item, index) => {
    progressMap.set(index, 0);

    const result = await uploadMediaComplete(item, (progress) => {
      progressMap.set(index, progress);
      updateOverallProgress();
    });

    return result;
  });

  return Promise.all(uploadPromises);
}


export function getMediaTypeFromMimeType(mimeType: string): 'images' | 'videos' | 'audio' | 'files' {
  if (mimeType?.startsWith('image/')) return 'images';
  if (mimeType?.startsWith('video/')) return 'videos';
  if (mimeType?.startsWith('audio/')) return 'audio';
  return 'files';
}


/**
 */
export function getMessageTypeFromMediaType(mediaType: 'image' | 'video' | 'audio' | 'file'): 'IMAGE' | 'VIDEO' | 'AUDIO' | 'FILE' {
  switch (mediaType) {
    case 'image': return 'IMAGE';
    case 'video': return 'VIDEO';
    case 'audio': return 'AUDIO';
    case 'file': return 'FILE';
  }
}

/**
 * Upload media metadata
 * @param formData - FormData containing the file and metadata
 * @returns Media object with upload information
 */
export async function uploadMedia(formData: FormData): Promise<Media> {
  const response = await chatClient.post(ChatConfig.uploadMedia, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  const data: any = response.data;

  // Backend responses vary by environment/version. Common shapes:
  // - { id, url, ... }
  // - { success: true, media: { id, url, ... } }
  // - { success: true, data: { id, url, ... } }
  // - { success: true, data: { media: { id, url, ... } } }
  const unwrapped =
    data?.media ??
    data?.data?.media ??
    data?.data ??
    data?.result?.media ??
    data?.result ??
    data;

  const url =
    unwrapped?.url ??
    unwrapped?.media_url ??
    unwrapped?.file_url ??
    unwrapped?.location ??
    unwrapped?.path;

  const id = unwrapped?.id ?? unwrapped?.media_id ?? unwrapped?.uuid;

  if (!url) {
    console.warn('[chat/uploadMedia] Missing url in response:', {
      topLevelKeys: data ? Object.keys(data) : null,
      unwrappedKeys: unwrapped ? Object.keys(unwrapped) : null
    });
  }

  return { ...(unwrapped as any), id, url } as Media;
}

/**
 * Get a short-lived download URL for private media.
 * Use when viewable_url is null or expired (e.g. restrict_saving_content or long-open chat).
 * On 403 (no access / restrict_saving_content), throws so UI can show "content not available".
 */
export async function getMediaDownloadUrl(
  mediaId: string
): Promise<{ download_url: string; expires_in: number }> {
  const endpoint = ChatConfig.getMediaDownloadUrl.replace(':mediaId', mediaId);
  try {
    const response = await chatClient.get<{ success: boolean; download_url: string; expires_in: number }>(endpoint);
    const data = response.data;
    if (!data?.download_url) {
      throw new Error('Invalid download-url response');
    }
    return { download_url: data.download_url, expires_in: data.expires_in ?? 3600 };
  } catch (error: any) {
    if (error.response?.status === 403) {
      const err = new Error('Access denied to media (e.g. restrict_saving_content)');
      (err as any).status = 403;
      throw err;
    }
    throw error;
  }
}

/**
 * Get media metadata
 */
export async function getMedia(mediaId: string): Promise<Media> {
  const endpoint = ChatConfig.getMedia.replace(':mediaId', mediaId);
  const response = await chatClient.get(endpoint);
  return response.data;
}

/**
 * Delete media
 */
export async function deleteMedia(mediaId: string): Promise<void> {
  const endpoint = ChatConfig.deleteMedia.replace(':mediaId', mediaId);
  const response = await chatClient.delete(endpoint);
  return response.data;
}