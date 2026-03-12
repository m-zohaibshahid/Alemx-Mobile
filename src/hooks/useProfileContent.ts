import { useState, useEffect, useCallback } from 'react';
import {
  getProfileContentWithCache,
  getProfileContentGroupWithCache,
  type ProfileContentType,
  type GetProfileContentParams,
  type ProfileContentResponse,
} from 'services/chat/profile-content';

export function useProfileContent<T = unknown>(
  chatId: string | undefined,
  contentType: ProfileContentType | null,
  params: GetProfileContentParams = {}
) {
  const [data, setData] = useState<ProfileContentResponse<T> | null>(null);
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchContent = useCallback(async () => {
    if (!chatId || !contentType) {
      setItems([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await getProfileContentWithCache<T>(chatId, contentType, { limit: 50, ...params });
      setData(response);
      const rawItems =
        (response?.data as any)?.items ??
        (response as any)?.items ??
        (Array.isArray((response as any)?.data) ? (response as any).data : []);
      setItems(Array.isArray(rawItems) ? rawItems : []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [chatId, contentType]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  return { data, items, loading, error, refetch: fetchContent };
}

/**
 * Fetch profile content (media, links, voice, files) for a group.
 * One request per filter (contentType), then cached.
 */
export function useGroupProfileContent<T = unknown>(
  groupId: string | undefined,
  contentType: ProfileContentType | null,
  params: GetProfileContentParams = {}
) {
  const [data, setData] = useState<ProfileContentResponse<T> | null>(null);
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchContent = useCallback(async () => {
    if (!groupId || !contentType) {
      setItems([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await getProfileContentGroupWithCache<T>(groupId, contentType, { limit: 50, ...params });
      setData(response);
      const rawItems =
        (response?.data as any)?.items ??
        (response as any)?.items ??
        (Array.isArray((response as any)?.data) ? (response as any).data : []);
      setItems(Array.isArray(rawItems) ? rawItems : []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [groupId, contentType]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  return { data, items, loading, error, refetch: fetchContent };
}
