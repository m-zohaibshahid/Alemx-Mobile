import { 
  smartCompress, 
  shouldCompress, 
  getOptimalSettings, 
  formatFileSize,
  getFileSize,
  type CompressionResult 
} from 'lib/utils/compression';

export interface MediaFile {
  uri: string;
  fileName: string;
  fileSize: number;
  type: string;
  width?: number;
  height?: number;
  duration?: number;
}

export interface CompressedMediaFile extends MediaFile {
  compressedSize: number;
  compressionRatio: number;
  originalSize: number;
  timeSaved: number;
  compressionMetadata: {
    originalSize: number;
    compressedSize: number;
    compressionRatio: number;
    dimensions: {
      original: { width?: number; height?: number };
      compressed: { width?: number; height?: number };
    };
    compressionApplied: boolean;
    timestamp: string;
    mediaType: string;
  };
}

export interface CompressionServiceOptions {
  thresholdMB?: number;
  mediaType?: 'photo' | 'video' | 'document' | 'story' | 'post' | 'reel';
  forceCompression?: boolean;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  videoBitrate?: number;
}

class CompressionService {
  private static instance: CompressionService;
  private compressionHistory: CompressionResult[] = [];

  static getInstance(): CompressionService {
    if (!CompressionService.instance) {
      CompressionService.instance = new CompressionService();
    }
    return CompressionService.instance;
  }

  /**
   * Compress a single media file
   */
  async compressMedia(
    media: MediaFile,
    options: CompressionServiceOptions = {}
  ): Promise<CompressedMediaFile> {
    const {
      thresholdMB = 3,
      mediaType = 'photo',
      forceCompression = false,
      maxWidth,
      maxHeight,
      quality,
      videoBitrate
    } = options;

    try {
      console.log(`🔧 CompressionService: Starting ${mediaType} compression for ${media.fileName}...`);
      console.log(`📊 File type: ${media.type}`);
      console.log(`📊 Original size: ${formatFileSize(media.fileSize)}`);
      console.log(`📊 Dimensions: ${media.width}x${media.height}`);

      // Check if compression is needed
      const { shouldCompress: needsCompression, currentSizeMB } = await shouldCompress(media.uri, thresholdMB,media.fileSize);

      if (!needsCompression && !forceCompression) {
        console.log(`✅ File size (${currentSizeMB.toFixed(2)}MB) is acceptable, skipping compression`);
        
        const result: CompressedMediaFile = {
          ...media,
          compressedSize: media.fileSize,
          compressionRatio: 0,
          originalSize: media.fileSize,
          timeSaved: 0,
          compressionMetadata: {
            originalSize: media.fileSize,
            compressedSize: media.fileSize,
            compressionRatio: 0,
            dimensions: {
              original: { width: media.width, height: media.height },
              compressed: { width: media.width, height: media.height }
            },
            compressionApplied: false,
            timestamp: new Date().toISOString(),
            mediaType
          }
        };

        return result;
      }

      console.log(`📊 File size: ${currentSizeMB.toFixed(2)}MB - compression needed`);

      // Get optimal settings
      const originalSize = await getFileSize(media.uri, media.type);
      let optimalSettings = getOptimalSettings(originalSize, media.type);

      // Override with custom settings if provided
      if (maxWidth || maxHeight || quality || videoBitrate) {
        optimalSettings = {
          ...optimalSettings,
          ...(maxWidth && { maxWidth }),
          ...(maxHeight && { maxHeight }),
          ...(quality && { quality }),
          ...(videoBitrate && { videoBitrate })
        };
      }

      console.log(`⚙️ Using optimal settings for ${mediaType}:`, optimalSettings);

      // Compress the media
      const compressionResult = await smartCompress(media.uri, media.type, optimalSettings,media.fileSize);

      console.log(`✅ ${mediaType} compression completed:`);
      console.log(`📊 Original size: ${formatFileSize(compressionResult.originalSize)}`);
      console.log(`📊 Compressed size: ${formatFileSize(compressionResult.size)}`);
      console.log(`📊 Compression ratio: ${compressionResult.compressionRatio.toFixed(2)}%`);
      console.log(`📊 Size reduction: ${formatFileSize(compressionResult.originalSize - compressionResult.size)}`);

      // Calculate time saved
      const timeSaved = Math.round((compressionResult.originalSize - compressionResult.size) / (1024 * 1024) * 0.5);
      console.log(`📊 Time saved: ~${timeSaved}s upload time`);

      // Add to history
      this.compressionHistory.push(compressionResult);

      const result: CompressedMediaFile = {
        uri: compressionResult.uri,
        fileName: compressionResult.fileName,
        fileSize: compressionResult.size,
        type: compressionResult.type,
        width: compressionResult.width || media.width,
        height: compressionResult.height || media.height,
        duration: media.duration,
        compressedSize: compressionResult.size,
        compressionRatio: compressionResult.compressionRatio,
        originalSize: compressionResult.originalSize,
        timeSaved,
        compressionMetadata: {
          originalSize: compressionResult.originalSize,
          compressedSize: compressionResult.size,
          compressionRatio: compressionResult.compressionRatio,
          dimensions: {
            original: { width: media.width, height: media.height },
            compressed: { width: compressionResult.width, height: compressionResult.height }
          },
          compressionApplied: compressionResult.compressionRatio > 0,
          timestamp: new Date().toISOString(),
          mediaType
        }
      };

      return result;

    } catch (error) {
      console.error(`❌ ${mediaType} compression failed:`, error);
      
      // Return original file if compression fails
      const result: CompressedMediaFile = {
        ...media,
        compressedSize: media.fileSize,
        compressionRatio: 0,
        originalSize: media.fileSize,
        timeSaved: 0,
        compressionMetadata: {
          originalSize: media.fileSize,
          compressedSize: media.fileSize,
          compressionRatio: 0,
          dimensions: {
            original: { width: media.width, height: media.height },
            compressed: { width: media.width, height: media.height }
          },
          compressionApplied: false,
          timestamp: new Date().toISOString(),
          mediaType
        }
      };

      return result;
    }
  }

  /**
   * Compress multiple media files
   */
  async compressMultipleMedia(
    mediaFiles: MediaFile[],
    options: CompressionServiceOptions = {}
  ): Promise<CompressedMediaFile[]> {
    console.log(`🔧 CompressionService: Starting batch compression for ${mediaFiles.length} files...`);
    
    const results: CompressedMediaFile[] = [];
    
    for (let i = 0; i < mediaFiles.length; i++) {
      const media = mediaFiles[i];
      console.log(`📁 Processing ${i + 1}/${mediaFiles.length}: ${media.fileName}`);
      
      const result = await this.compressMedia(media, options);
      results.push(result);
    }
    
    console.log(`✅ Batch compression completed: ${results.length} files processed`);
    return results;
  }

  /**
   * Get compression statistics
   */
  getCompressionStats() {
    if (this.compressionHistory.length === 0) {
      return {
        totalFiles: 0,
        totalOriginalSize: 0,
        totalCompressedSize: 0,
        totalSavings: 0,
        averageCompressionRatio: 0,
        totalTimeSaved: 0,
        formattedStats: {
          totalOriginalSize: '0 B',
          totalCompressedSize: '0 B',
          totalSavings: '0 B',
          averageCompressionRatio: '0%',
          totalTimeSaved: '0s'
        }
      };
    }

    const totalOriginalSize = this.compressionHistory.reduce((sum, result) => sum + result.originalSize, 0);
    const totalCompressedSize = this.compressionHistory.reduce((sum, result) => sum + result.size, 0);
    const totalSavings = totalOriginalSize - totalCompressedSize;
    const averageCompressionRatio = this.compressionHistory.reduce((sum, result) => sum + result.compressionRatio, 0) / this.compressionHistory.length;
    const totalTimeSaved = Math.round(totalSavings / (1024 * 1024) * 0.5);

    return {
      totalFiles: this.compressionHistory.length,
      totalOriginalSize,
      totalCompressedSize,
      totalSavings,
      averageCompressionRatio,
      totalTimeSaved,
      formattedStats: {
        totalOriginalSize: formatFileSize(totalOriginalSize),
        totalCompressedSize: formatFileSize(totalCompressedSize),
        totalSavings: formatFileSize(totalSavings),
        averageCompressionRatio: `${averageCompressionRatio.toFixed(2)}%`,
        totalTimeSaved: `${totalTimeSaved}s`
      }
    };
  }

  /**
   * Clear compression history
   */
  clearHistory() {
    this.compressionHistory = [];
  }

  /**
   * Get compression history
   */
  getHistory() {
    return [...this.compressionHistory];
  }
}

// Export singleton instance
export const compressionService = CompressionService.getInstance();
export default compressionService;

