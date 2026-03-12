export function isFile(url: string) {
  if (!url) return false;

  // Strip query string for more reliable extension detection (presigned URLs etc.)
  const [withoutQuery] = url.split('?');

  // If it clearly looks like an image or video file – NEVER treat as "file"
  const mediaExtensions = /\.(jpe?g|png|gif|webp|heic|bmp|mp4|mov|avi|mkv|webm)$/i;
  if (mediaExtensions.test(withoutQuery)) {
    return false;
  }

  // Common "file" style extensions we want to treat as attachments
  // (documents, archives, audio files, etc.)
  const fileExtensions =
    /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|csv|txt|rtf|zip|rar|mp3|m4a|aac|wav|flac|ogg)$/i;
  if (fileExtensions.test(withoutQuery)) {
    return true;
  }

  // Some backends store documents under a dedicated folder without extension.
  // Heuristic: if path contains "document", "documents", "docs" or "files",
  // and it does NOT look like an image/video, treat it as a file.
  const lower = withoutQuery.toLowerCase();
  if (
    (lower.includes('/document') ||
      lower.includes('/documents') ||
      lower.includes('/docs') ||
      lower.includes('/files') ||
      lower.includes('/attachments')) &&
    !mediaExtensions.test(lower)
  ) {
    return true;
  }

  return false;
}


