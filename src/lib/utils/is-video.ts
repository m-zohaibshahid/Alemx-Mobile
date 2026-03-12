export function isVideo(item: string) {
  if (!item || typeof item !== 'string') {
    return false;
  }
  
  // Remove query parameters and hash fragments for extension checking
  const lower = item.toLowerCase();
  const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.m4v'];
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.heic', '.heif'];

  // Support for ph:// URIs that might have been tagged with an extension for type detection
  if (lower.startsWith('ph://') && (lower.includes('video') || videoExtensions.some(ext => lower.includes(ext)))) {
    return true;
  }

  // Remove query parameters and hash fragments for standard extension checking
  const urlWithoutParams = item.split('?')[0].split('#')[0];
  const lowerPath = urlWithoutParams.toLowerCase();
  
  const isVideoExtension = videoExtensions.some(ext => lowerPath.endsWith(ext));
  if (isVideoExtension) {
    return true;
  }

  const isImageExtension = imageExtensions.some(ext => lowerPath.endsWith(ext));
  if (isImageExtension) {
    return false;
  }
  const hasVideoPath = lowerPath.includes('/videos/') || lowerPath.includes('/reels/');
  const hasPhotoPath = lowerPath.includes('/photos/');
  const hasStoriesPath = lowerPath.includes('/stories/');
  if (hasVideoPath && !isImageExtension) {
    return true;
  }
  if ((hasStoriesPath || hasPhotoPath) && !isImageExtension && !isVideoExtension) {
    return false; 
  }

  return false;
}
