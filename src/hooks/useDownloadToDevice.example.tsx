

import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { useDownloadToDevice } from './useDownloadToDevice';
import { useDownloadToDeviceWithProgress } from './useDownloadToDeviceWithProgress';
import UploadProgressModal from 'components/modals/upload-progress';

// ============================================
// EXAMPLE 1: Basic usage with manual progress modal
// ============================================
export function Example1_BasicUsage() {
  const { download, downloadState, cancelDownload } = useDownloadToDevice();

  const handleDownload = async () => {
    await download({
      url: 'https://example.com/video.mp4',
      fileName: 'my-video.mp4',
      onProgress: (progress) => {
        console.log(`Download progress: ${progress}%`);
      },
      onSuccess: (filePath) => {
        console.log('Downloaded to:', filePath);
      },
      onError: (error) => {
        console.error('Download failed:', error);
      },
    });
  };

  return (
    <>
      <TouchableOpacity onPress={handleDownload}>
        <Text>Download</Text>
      </TouchableOpacity>

      {/* Manual progress modal */}
      <UploadProgressModal
        isVisible={downloadState.isDownloading}
        progress={downloadState.progress}
        message="Downloading: my-video.mp4"
      />
    </>
  );
}

// ============================================
// EXAMPLE 2: Usage with automatic progress modal
// ============================================
export function Example2_WithAutoProgress() {
  const { download, ProgressModal } = useDownloadToDeviceWithProgress();

  const handleDownload = async () => {
    await download({
      url: 'https://example.com/video.mp4',
      fileName: 'my-video.mp4',
      onSuccess: (filePath) => {
        console.log('Downloaded to:', filePath);
      },
    });
  };

  return (
    <>
      <TouchableOpacity onPress={handleDownload}>
        <Text>Download</Text>
      </TouchableOpacity>

      {/* Progress modal is automatically shown/hidden */}
      <ProgressModal />
    </>
  );
}

// ============================================
// EXAMPLE 3: Download story media
// ============================================
export function Example3_DownloadStory() {
  const { download, ProgressModal } = useDownloadToDeviceWithProgress();

  const handleDownloadStory = async (storyUrl: string, storyId: string) => {
    const isVideo = storyUrl.includes('.mp4') || storyUrl.includes('.mov');
    const extension = isVideo ? 'mp4' : 'jpg';
    
    await download({
      url: storyUrl,
      fileName: `story_${storyId}.${extension}`,
      onSuccess: (filePath) => {
        console.log('Story saved to:', filePath);
      },
    });
  };

  return (
    <>
      <TouchableOpacity onPress={() => handleDownloadStory('https://...', '123')}>
        <Text>Download Story</Text>
      </TouchableOpacity>
      <ProgressModal />
    </>
  );
}

// ============================================
// EXAMPLE 4: Download reel/post media
// ============================================
export function Example4_DownloadReel() {
  const { download, ProgressModal } = useDownloadToDeviceWithProgress();

  const handleDownloadReel = async (reelUrl: string, reelId: string) => {
    await download({
      url: reelUrl,
      fileName: `reel_${reelId}.mp4`,
      showToast: true, // Show success/error toast
      onSuccess: (filePath) => {
        console.log('Reel saved to:', filePath);
      },
    });
  };

  return (
    <>
      <TouchableOpacity onPress={() => handleDownloadReel('https://...', '456')}>
        <Text>Download Reel</Text>
      </TouchableOpacity>
      <ProgressModal />
    </>
  );
}

// ============================================
// EXAMPLE 5: Custom path and no toast
// ============================================
export function Example5_CustomOptions() {
  const { download, ProgressModal } = useDownloadToDeviceWithProgress();

  const handleDownload = async () => {
    await download({
      url: 'https://example.com/file.pdf',
      fileName: 'document.pdf',
      customPath: '/custom/path/document.pdf', // Custom save location
      showToast: false, // Don't show toast notifications
      onProgress: (progress) => {
        // Custom progress handling
        console.log(`Custom progress: ${progress}%`);
      },
      onSuccess: (filePath) => {
        // Custom success handling
        console.log('Custom success:', filePath);
      },
    });
  };

  return (
    <>
      <TouchableOpacity onPress={handleDownload}>
        <Text>Download with Custom Options</Text>
      </TouchableOpacity>
      <ProgressModal />
    </>
  );
}
