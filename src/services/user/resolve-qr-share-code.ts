import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';

/**
 * Resolve a QR share code (e.g. "ypg9ZI") to the actual user_id.
 * Backend: GET /users/qr-share/:code
 * Use this when navigating to profile from a QR/deeplink that uses the short code.
 */
async function fetchResolvedUserId(code: string): Promise<string> {
  const res = await client.get(`${UserConfig.resolveQrShareCode}/${code}`);
  const data = res.data as any;
  const userId =
    data?.data?.user_id ??
    data?.user_id ??
    (data?.data && typeof data.data === 'object' && 'user_id' in data.data
      ? (data.data as { user_id: string }).user_id
      : null);
  if (!userId || typeof userId !== 'string') {
    throw new Error('Invalid resolve QR response: missing user_id');
  }
  return userId;
}

function useResolveQrShareCode(code: string | null, enabled: boolean) {
  return useQuery({
    queryKey: [QUERY_KEYS.getQR, 'resolve', code],
    queryFn: () => fetchResolvedUserId(code!),
    enabled: !!code && enabled,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export default useResolveQrShareCode;
export { fetchResolvedUserId };
