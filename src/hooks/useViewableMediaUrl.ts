export interface UseViewableMediaUrlResult {
  url: string;
  isLoading: boolean;
  error: Error | null;
  downloadProgress: number | null;
}

/**
 * Returns the given URL for display (simple pass-through).
 * No viewable_url expiry or download-url fallback; use attachment/message url directly.
 */
export function useViewableMediaUrl(
  _mediaId: string | undefined,
  viewableUrl: string | null | undefined,
  _expiresAtSeconds?: number | null
): UseViewableMediaUrlResult {
  const url = (viewableUrl ?? '').trim();
  return { url, isLoading: false, error: null, downloadProgress: null };
}
