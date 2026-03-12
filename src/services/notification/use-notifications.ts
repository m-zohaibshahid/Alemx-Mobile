import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import NotificationConfig from 'services/notification/config';
import type { GetNotificationsResponse } from 'types/services/notification';


async function fetchNotifications({ pageParam }: { pageParam: number | string }) {
  const limit = 100;
  const lastKey = typeof pageParam === 'string' ? pageParam : '';

  console.log('📡 Fetching notifications:', { limit, lastKey, pageParam });

  const res = await client.get(NotificationConfig.notification, {
    params: {
      limit,
      ...(lastKey && { last_key: lastKey }),
    },
  });

  console.log('✅ Notifications fetched:', {
    success: res.data.success,
    count: res.data.data?.notifications?.length || 0,
    lastKey: res.data.data?.last_key
  });

  return res.data as GetNotificationsResponse;
}

function useNotifications() {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.notifications],
    queryFn: fetchNotifications,
    getNextPageParam: ({ data }) => {
      if (!data?.last_key) return undefined;
      return data.last_key;
    },
    initialPageParam: '',
  });
}

export default useNotifications;
