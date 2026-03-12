export interface FileMeta {
  displayName: string;
  extension: string;
}

/**
 * Extract a human‑readable file name and extension from a URL or path.
 *
 * Handles:
 * - Plain URLs: https://cdn/.../file.pdf
 * - URLs with query params: https://cdn/.../file.pdf?X-Amz-Algorithm=...
 * - Presigned URLs with content-disposition:
 *   ...?response-content-disposition=attachment%3B%20filename%3D%22my-doc.pdf%22
 */
export function parseFileMetaFromUrl(url: string | null | undefined): FileMeta {
  if (!url || typeof url !== 'string') {
    return {
      displayName: 'Unknown file',
      extension: 'FILE',
    };
  }

  let filename: string | null = null;

  try {
    const parsed = new URL(url);

    // 1) Try to read from response-content-disposition if present (common with presigned URLs)
    const contentDisposition =
      parsed.searchParams.get('response-content-disposition') ||
      parsed.searchParams.get('Content-Disposition');

    if (contentDisposition) {
      const decoded = decodeURIComponent(contentDisposition);
      const match = decoded.match(/filename\*?=(?:UTF-8'')?"?([^\";]+)/i);
      if (match && match[1]) {
        filename = match[1].trim();
      }
    }

    // 2) Fall back to last segment of the path
    if (!filename) {
      const pathSegments = parsed.pathname.split('/').filter(Boolean);
      if (pathSegments.length > 0) {
        filename = pathSegments[pathSegments.length - 1];
      }
    }
  } catch {
    // Fallback if URL constructor fails (e.g. plain path)
    const [withoutQuery] = url.split('?');
    const segments = withoutQuery.split('/').filter(Boolean);
    if (segments.length > 0) {
      filename = segments[segments.length - 1];
    }
  }

  if (!filename) {
    return {
      displayName: 'Unknown file',
      extension: 'FILE',
    };
  }

  // Decode any remaining URL encoding
  const safeFilename = decodeURIComponent(filename);

  const lastDotIndex = safeFilename.lastIndexOf('.');
  if (lastDotIndex === -1 || lastDotIndex === safeFilename.length - 1) {
    // No extension
    return {
      displayName: safeFilename,
      extension: 'FILE',
    };
  }

  const baseName = safeFilename.slice(0, lastDotIndex);
  const ext = safeFilename.slice(lastDotIndex + 1);

  return {
    displayName: `${baseName}.${ext}`,
    extension: ext.toUpperCase(),
  };
}

