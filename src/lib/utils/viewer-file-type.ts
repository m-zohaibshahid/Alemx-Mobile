import { Platform } from 'react-native';

export function getViewerFileTypeForPlatform(
  mimeType: string,
  fileName?: string
): string | null {
  let mime = (mimeType || '').toLowerCase();

  // 🔥 If backend sends wrong mime, detect from extension
  if (!mime || mime === 'application/octet-stream') {
    const ext = fileName?.split('.').pop()?.toLowerCase();

    switch (ext) {
      case 'jpg':
      case 'jpeg':
        mime = 'image/jpeg';
        break;
      case 'png':
        mime = 'image/png';
        break;
      case 'mp4':
        mime = 'video/mp4';
        break;
      case 'mp3':
        mime = 'audio/mpeg';
        break;
      case 'pdf':
        mime = 'application/pdf';
        break;
      case 'doc':
        mime = 'application/msword';
        break;
      case 'docx':
        mime =
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        break;
      case 'xls':
        mime = 'application/vnd.ms-excel';
        break;
      case 'xlsx':
        mime =
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        break;
      case 'ppt':
        mime = 'application/vnd.ms-powerpoint';
        break;
      case 'pptx':
        mime =
          'application/vnd.openxmlformats-officedocument.presentationml.presentation';
        break;
      default:
        return null; // ❌ Unknown file → do not open
    }
  }

  // ================= ANDROID =================
  if (Platform.OS === 'android') {
    // Media (You should open these internally ideally)
    if (mime.startsWith('image/')) return mime;
    if (mime.startsWith('video/')) return mime;
    if (mime.startsWith('audio/')) return mime;

    // Documents
    if (
      mime === 'application/pdf' ||
      mime === 'application/msword' ||
      mime ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mime === 'application/vnd.ms-excel' ||
      mime ===
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      mime === 'application/vnd.ms-powerpoint' ||
      mime ===
        'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ) {
      return mime;
    }

    return null; // ❌ Prevents huge app list
  }

  // ================= iOS =================

  if (mime.startsWith('image/')) return 'public.image';
  if (mime.startsWith('video/')) return 'public.movie';
  if (mime.startsWith('audio/')) return 'public.audio';

  if (mime === 'application/pdf') return 'public.pdf';
  if (mime === 'application/msword') return 'com.microsoft.word.doc';
  if (
    mime ===
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )
    return 'org.openxmlformats.wordprocessingml.document';
  if (mime === 'application/vnd.ms-excel')
    return 'com.microsoft.excel.xls';
  if (
    mime ===
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  )
    return 'org.openxmlformats.spreadsheetml.sheet';
  if (mime === 'application/vnd.ms-powerpoint')
    return 'com.microsoft.powerpoint.ppt';
  if (
    mime ===
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  )
    return 'org.openxmlformats.presentationml.presentation';

  return null; // ❌ Prevents wrong preview
}
