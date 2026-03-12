import { useState, useCallback } from 'react';
import { 
  smartCompress, 
  shouldCompress, 
  getOptimalSettings, 
  formatFileSize,
  getFileSize,
  type CompressionResult 
} from 'lib/utils/compression';

export interface CompressionOptions {
  thresholdMB?: number;
  mediaType?: 'photo' | 'video' | 'document' | 'story' | 'post' | 'reel';
  showProgress?: boolean;
  onProgress?: (progress: number, status: string) => void;
  onComplete?: (result: CompressionResult) => void;
  onError?: (error: Error) => void;
}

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
  timeSaved: number; // in seconds
}

export const useCompression = () => {
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [compressionStatus, setCompressionStatus] = useState('');
  const [compressionHistory, setCompressionHistory] = useState<CompressionResult[]>([]);

  const compressMedia = useCallback(async (
    media: MediaFile,
    options: CompressionOptions = {}
  ): Promise<CompressedMediaFile> => {
    const {
      thresholdMB = 3,
      mediaType = 'photo',
      showProgress = true,
      onProgress,
      onComplete,
      onError
    } = options;

    try {
      if (showProgress) {
        setIsCompressing(true);
        setCompressionProgress(0);
        setCompressionStatus(`Optimizing ${mediaType}...`);
      }

      console.log(`🔧 Starting ${mediaType} compression for ${media.fileName}...`);
      console.log(`📊 File type: ${media.type}`);
      console.log(`📊 Original size: ${formatFileSize(media.fileSize)}`);
      console.log(`📊 Dimensions: ${media.width}x${media.height}`);

      // Update progress
      if (showProgress) {
        setCompressionProgress(10);
        onProgress?.(10, `Analyzing ${mediaType}...`);
      }

      // Check if compression is needed
      const { shouldCompress: needsCompression, currentSizeMB } = await shouldCompress(media.uri, thresholdMB);

      if (!needsCompression) {
        console.log(`✅ File size (${currentSizeMB.toFixed(2)}MB) is acceptable, skipping compression`);
        const result: CompressedMediaFile = {
          ...media,
          compressedSize: media.fileSize,
          compressionRatio: 0,
          originalSize: media.fileSize,
          timeSaved: 0
        };

        if (showProgress) {
          setCompressionProgress(100);
          setCompressionStatus(`${mediaType} ready for upload`);
        }

        onComplete?.(result);
        return result;
      }

      console.log(`📊 File size: ${currentSizeMB.toFixed(2)}MB - compression needed`);
      
      if (showProgress) {
        setCompressionProgress(20);
        onProgress?.(20, `Preparing ${mediaType} for compression...`);
      }

      // Get optimal settings based on file size and type
      const originalSize = await getFileSize(media.uri, media.type);
      const optimalSettings = getOptimalSettings(originalSize, media.type);

      console.log(`⚙️ Using optimal settings for ${mediaType}:`, optimalSettings);
      
      if (showProgress) {
        setCompressionProgress(30);
        onProgress?.(30, `Compressing ${mediaType}...`);
      }

      // Compress the media
      const compressionResult = await smartCompress(media.uri, media.type, optimalSettings);

      console.log(`✅ ${mediaType} compression completed:`);
      console.log(`📊 Original size: ${formatFileSize(compressionResult.originalSize)}`);
      console.log(`📊 Compressed size: ${formatFileSize(compressionResult.size)}`);
      console.log(`📊 Compression ratio: ${compressionResult.compressionRatio.toFixed(2)}%`);
      console.log(`📊 Size reduction: ${formatFileSize(compressionResult.originalSize - compressionResult.size)}`);

      // Calculate time saved (rough estimate: 1MB = 0.5s upload time)
      const timeSaved = Math.round((compressionResult.originalSize - compressionResult.size) / (1024 * 1024) * 0.5);
      console.log(`📊 Time saved: ~${timeSaved}s upload time`);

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
        timeSaved
      };

      // Add to compression history
      setCompressionHistory(prev => [...prev, compressionResult]);

      if (showProgress) {
        setCompressionProgress(100);
        setCompressionStatus(`${mediaType} optimized successfully!`);
        onProgress?.(100, `${mediaType} optimized successfully!`);
      }

      onComplete?.(result);
      return result;

    } catch (error) {
      console.error(`❌ ${mediaType} compression failed:`, error);
      
      const errorMessage = `Failed to compress ${mediaType}. Using original file.`;
      if (showProgress) {
        setCompressionStatus(errorMessage);
        onProgress?.(0, errorMessage);
      }
      
      onError?.(error as Error);

      // Return original file if compression fails
      const result: CompressedMediaFile = {
        ...media,
        compressedSize: media.fileSize,
        compressionRatio: 0,
        originalSize: media.fileSize,
        timeSaved: 0
      };

      return result;
    } finally {
      if (showProgress) {
        setTimeout(() => {
          setIsCompressing(false);
          setCompressionProgress(0);
          setCompressionStatus('');
        }, 1000);
      }
    }
  }, []);

  const compressMultipleMedia = useCallback(async (
    mediaFiles: MediaFile[],
    options: CompressionOptions = {}
  ): Promise<CompressedMediaFile[]> => {
    console.log(`🔧 Starting batch compression for ${mediaFiles.length} files...`);
    
    const results: CompressedMediaFile[] = [];
    
    for (let i = 0; i < mediaFiles.length; i++) {
      const media = mediaFiles[i];
      console.log(`📁 Processing ${i + 1}/${mediaFiles.length}: ${media.fileName}`);
      
      const result = await compressMedia(media, {
        ...options,
        onProgress: (progress, status) => {
          const batchProgress = ((i + progress / 100) / mediaFiles.length) * 100;
          options.onProgress?.(Math.round(batchProgress), `${status} (${i + 1}/${mediaFiles.length})`);
        }
      });
      
      results.push(result);
    }
    
    console.log(`✅ Batch compression completed: ${results.length} files processed`);
    return results;
  }, [compressMedia]);

  const getCompressionStats = useCallback(() => {
    if (compressionHistory.length === 0) {
      return {
        totalFiles: 0,
        totalOriginalSize: 0,
        totalCompressedSize: 0,
        totalSavings: 0,
        averageCompressionRatio: 0,
        totalTimeSaved: 0
      };
    }

    const totalOriginalSize = compressionHistory.reduce((sum, result) => sum + result.originalSize, 0);
    const totalCompressedSize = compressionHistory.reduce((sum, result) => sum + result.size, 0);
    const totalSavings = totalOriginalSize - totalCompressedSize;
    const averageCompressionRatio = compressionHistory.reduce((sum, result) => sum + result.compressionRatio, 0) / compressionHistory.length;
    const totalTimeSaved = Math.round(totalSavings / (1024 * 1024) * 0.5);

    return {
      totalFiles: compressionHistory.length,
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
  }, [compressionHistory]);

  const clearCompressionHistory = useCallback(() => {
    setCompressionHistory([]);
  }, []);

  return {
    // State
    isCompressing,
    compressionProgress,
    compressionStatus,
    compressionHistory,
    
    // Functions
    compressMedia,
    compressMultipleMedia,
    getCompressionStats,
    clearCompressionHistory,
    
    // Utilities
    formatFileSize
  };
};

export default useCompression;

