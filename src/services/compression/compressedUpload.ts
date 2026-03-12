import compressionService, { type MediaFile, type CompressedMediaFile } from './compressionService';
import uploadMedia from '../upload/uploadMedia';

export interface CompressedUploadOptions {
  thresholdMB?: number;
  mediaType?: 'photo' | 'video' | 'document' | 'story' | 'post' | 'reel';
  forceCompression?: boolean;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  videoBitrate?: number;
  showProgress?: boolean;
  onProgress?: (progress: number, status: string) => void;
}

export interface CompressedUploadResult {
  success: boolean;
  data?: any;
  error?: string;
  compressionStats?: {
    originalSize: number;
    compressedSize: number;
    compressionRatio: number;
    timeSaved: number;
  };
}

/**
 * Upload media with automatic compression
 */
export const uploadWithCompression = async (
  media: MediaFile,
  resource: 'posts' | 'stories' | 'reels' | 'musics' | 'comments',
  is_paid: boolean = false,
  additionalData: any = {},
  options: CompressedUploadOptions = {}
): Promise<CompressedUploadResult> => {
  try {
    console.log(`🚀 Starting compressed upload for ${media.fileName}...`);
    
    // Compress the media first
    const compressedMedia = await compressionService.compressMedia(media, {
      thresholdMB: options.thresholdMB || 3,
      mediaType: options.mediaType || 'photo',
      forceCompression: options.forceCompression || false,
      maxWidth: options.maxWidth,
      maxHeight: options.maxHeight,
      quality: options.quality,
      videoBitrate: options.videoBitrate
    });

    console.log(`✅ Media compressed successfully:`);
    console.log(`📊 Original: ${compressedMedia.compressionMetadata.originalSize} bytes`);
    console.log(`📊 Compressed: ${compressedMedia.compressionMetadata.compressedSize} bytes`);
    console.log(`📊 Ratio: ${compressedMedia.compressionMetadata.compressionRatio.toFixed(2)}%`);

    // Upload the compressed media
    const uploadResult = await uploadMedia(
      {
        uri: compressedMedia.uri,
        fileName: compressedMedia.fileName,
        fileSize: compressedMedia.compressedSize,
        type: compressedMedia.type,
        width: compressedMedia.width,
        height: compressedMedia.height,
        duration: compressedMedia.duration
      },
      resource,
      is_paid,
      additionalData
    );

    if (uploadResult) {
      console.log(`✅ Upload successful for ${media.fileName}`);
      
      return {
        success: true,
        data: uploadResult,
        compressionStats: {
          originalSize: compressedMedia.originalSize,
          compressedSize: compressedMedia.compressedSize,
          compressionRatio: compressedMedia.compressionRatio,
          timeSaved: compressedMedia.timeSaved
        }
      };
    } else {
      throw new Error('Upload failed');
    }

  } catch (error) {
    console.error(`❌ Compressed upload failed for ${media.fileName}:`, error);
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

/**
 * Upload multiple media files with compression
 */
export const uploadMultipleWithCompression = async (
  mediaFiles: MediaFile[],
  resource: 'posts' | 'stories' | 'reels' | 'musics' | 'comments',
  is_paid: boolean = false,
  additionalData: any = {},
  options: CompressedUploadOptions = {}
): Promise<CompressedUploadResult[]> => {
  console.log(`🚀 Starting batch compressed upload for ${mediaFiles.length} files...`);
  
  const results: CompressedUploadResult[] = [];
  
  for (let i = 0; i < mediaFiles.length; i++) {
    const media = mediaFiles[i];
    console.log(`📁 Processing ${i + 1}/${mediaFiles.length}: ${media.fileName}`);
    
    const result = await uploadWithCompression(media, resource, is_paid, additionalData, {
      ...options,
      onProgress: (progress, status) => {
        const batchProgress = ((i + progress / 100) / mediaFiles.length) * 100;
        options.onProgress?.(Math.round(batchProgress), `${status} (${i + 1}/${mediaFiles.length})`);
      }
    });
    
    results.push(result);
  }
  
  console.log(`✅ Batch upload completed: ${results.length} files processed`);
  return results;
};

/**
 * Get compression statistics
 */
export const getCompressionStats = () => {
  return compressionService.getCompressionStats();
};

/**
 * Clear compression history
 */
export const clearCompressionHistory = () => {
  compressionService.clearHistory();
};

export default {
  uploadWithCompression,
  uploadMultipleWithCompression,
  getCompressionStats,
  clearCompressionHistory
};

