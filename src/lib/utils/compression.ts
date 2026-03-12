import { Platform } from 'react-native';
import { Video, Image } from 'react-native-compressor';
import RNFS from 'react-native-fs';

export interface CompressionResult {
  uri: string;
  size: number;
  originalSize: number;
  compressionRatio: number;
  width: number;
  height: number;
  fileName: string;
  type: string;
}

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  videoBitrate?: number;
  videoFramerate?: number;
}

/**
 * Get file size in bytes.
 * On iOS ph:// URIs, copies asset to temp and stats it; pass mimeType to use the correct copy API (image vs video).
 */
export const getFileSize = async (uri: string, mimeType?: string): Promise<number> => {
  try {
    if (Platform.OS === 'ios' && uri?.startsWith('ph://')) {
      const dir = RNFS.TemporaryDirectoryPath.replace(/\/$/, '');
      const tempPath = `${dir}/size_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      try {
        if (mimeType?.toLowerCase().startsWith('video/')) {
          await RNFS.copyAssetsVideoIOS(uri, tempPath);
        } else {
          await RNFS.copyAssetsFileIOS(uri, tempPath, 0, 0);
        }
        const stats = await RNFS.stat(tempPath);
        try {
          await RNFS.unlink(tempPath);
        } catch {
        }
        return stats.size;
      } catch {
        return 0;
      }
    }
    const path = uri.startsWith('file://') ? uri.replace('file://', '') : uri;
    const stats = await RNFS.stat(path);
    return stats.size;
  } catch (error) {
    console.error('Error getting file size:', error);
    return 0;
  }
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Extract filename from URI
 */
export const getFileNameFromUri = (uri: string): string => {
  try {
    const fileName = uri.split('/').pop() || 'compressed_file';
    return fileName;
  } catch (error) {
    console.error('Error extracting filename:', error);
    return 'compressed_file';
  }
};

/**
 * Compress image with quality optimization
 */
export const compressImage = async (
  uri: string,
  options: CompressionOptions = {}
): Promise<CompressionResult> => {
  try {
    console.log('🖼️ Starting image compression...');
    
    // Get original file size
    const originalSize = await getFileSize(uri);
    console.log(`📊 Original image size: ${formatFileSize(originalSize)}`);
    
    // Default compression options
    const {
      maxWidth = 1080,
      maxHeight = 1920,
      quality = 0.8
    } = options;
    
    // Compress the image using react-native-compressor
    const compressedImageUri = await Image.compress(uri, {
      maxWidth,
      maxHeight,
      quality,
      output: 'jpg'
    });
    
    // Get compressed file size
    const compressedSize = await getFileSize(compressedImageUri);
    const compressionRatio = originalSize > 0 ? (1 - compressedSize / originalSize) * 100 : 0;
    
    console.log(`📊 Compressed image size: ${formatFileSize(compressedSize)}`);
    console.log(`📊 Compression ratio: ${compressionRatio.toFixed(2)}%`);
    console.log(`📊 Size reduction: ${formatFileSize(originalSize - compressedSize)}`);
    
    return {
      uri: compressedImageUri,
      size: compressedSize,
      originalSize,
      compressionRatio,
      width: maxWidth,
      height: maxHeight,
      fileName: getFileNameFromUri(compressedImageUri) || 'compressed_image.jpg',
      type: 'image/jpeg'
    };
  } catch (error) {
    console.error('❌ Image compression failed:', error);
    throw new Error(`Image compression failed: ${error}`);
  }
};

/**
 * Compress video with quality optimization
 */
export const compressVideo = async (
  uri: string,
  options: CompressionOptions = {},
  fileSize:number
): Promise<CompressionResult> => {
  try {
    console.log('🎥 Starting video compression...');
    let originalSize;
    if(!fileSize){
      originalSize = await getFileSize(uri);
      console.log(`📊 Original video size: ${formatFileSize(originalSize)}`);
      } else{
        originalSize = fileSize;
       console.log(`📊 Original video size: ${formatFileSize(fileSize)}`);
      }
    const {
      maxWidth = 1080,
      maxHeight = 1920,
      videoBitrate = 2000000, // 2 Mbps
      videoFramerate = 30
    } = options;
    
    // Compress the video using react-native-compressor
    const compressedVideoUri = await Video.compress(uri, {
      bitrate: videoBitrate,
      maxSize: Math.max(maxWidth, maxHeight),
      getCancellationId: (cancellationId) => {
        console.log('Video compression cancellation ID:', cancellationId);
      }
    }, (progress) => {
    });
    
    // Get compressed file size
    const compressedSize = await getFileSize(compressedVideoUri);
    const compressionRatio = originalSize > 0 ? (1 - compressedSize / originalSize) * 100 : 0;
    
    console.log(`📊 Compressed video size: ${formatFileSize(compressedSize)}`);
    console.log(`📊 Compression ratio: ${compressionRatio.toFixed(2)}%`);
    console.log(`📊 Size reduction: ${formatFileSize(originalSize - compressedSize)}`);
    
    // Extract filename from URI
    const fileName = getFileNameFromUri(compressedVideoUri) || 'compressed_video.mp4';
    
    return {
      uri: compressedVideoUri,
      size: compressedSize,
      originalSize,
      compressionRatio,
      width: maxWidth,
      height: maxHeight,
      fileName,
      type: 'video/mp4'
    };
  } catch (error) {
    console.error('❌ Video compression failed:', error);
    throw new Error(`Video compression failed: ${error}`);
  }
};

/**
 * Smart compression based on file type and size
 */
export const smartCompress = async (
  uri: string,
  fileType: string,
  options: CompressionOptions = {},
  fileSize:number,
): Promise<CompressionResult> => {
  try {
    // Defensive check: ensure fileType is a string
    const safeFileType = fileType || 'image/jpeg';
    console.log(`🔧 Smart compression for ${safeFileType}...`);
    
    const lower = safeFileType.toLowerCase();
    const isVideo = lower.startsWith('video/') || lower === 'video';
    const isImage = lower.startsWith('image/') || lower === 'image';

    if (isVideo) {
      return await compressVideo(uri, options,fileSize);
    } else if (isImage) {
      return await compressImage(uri, options);
    } else {
      throw new Error(`Unsupported file type: ${safeFileType}`);
    }
  } catch (error) {
    console.error('❌ Smart compression failed:', error);
    throw error;
  }
};

/**
 * Check if compression is needed based on file size
 */
export const shouldCompress = async (
  uri: string,
  maxSizeMB: number = 10,
  fileSize:number
): Promise<{ shouldCompress: boolean; currentSizeMB: number }> => {
  try {
    const size = await getFileSize(uri);
    const sizeMB = size / (1024 * 1024);
    if(fileSize){
      const sizeInMB = fileSize / (1024 * 1024);
      return {
        shouldCompress: sizeInMB > maxSizeMB,
        currentSizeMB: sizeInMB
      };
    }else{
      return {
        shouldCompress: sizeMB > maxSizeMB,
        currentSizeMB: sizeMB
      };
    }
    
  } catch (error) {
    console.error('❌ Error checking compression need:', error);
    return { shouldCompress: true, currentSizeMB: 0 };
  }
};

/**
 * Get optimal compression settings based on file size and type
 */
export const getOptimalSettings = (
  originalSize: number,
  fileType: string
): CompressionOptions => {
  const sizeMB = originalSize / (1024 * 1024);
  const safeFileType = (fileType || '').toLowerCase();
  
  if (safeFileType.startsWith('video/')) {
    // Video settings based on size
    if (sizeMB > 100) {
      return {
        maxWidth: 720,
        maxHeight: 1280,
        videoBitrate: 1500000, // 1.5 Mbps
        videoFramerate: 24
      };
    } else if (sizeMB > 50) {
      return {
        maxWidth: 1080,
        maxHeight: 1920,
        videoBitrate: 2000000, // 2 Mbps
        videoFramerate: 30
      };
    } else {
      return {
        maxWidth: 1080,
        maxHeight: 1920,
        videoBitrate: 3000000, // 3 Mbps
        videoFramerate: 30
      };
    }
  } else {
    // Image settings based on size
    if (sizeMB > 20) {
      return {
        maxWidth: 720,
        maxHeight: 1280,
        quality: 0.7
      };
    } else if (sizeMB > 10) {
      return {
        maxWidth: 1080,
        maxHeight: 1920,
        quality: 0.8
      };
    } else {
      return {
        maxWidth: 1080,
        maxHeight: 1920,
        quality: 0.9
      };
    }
  }
};

