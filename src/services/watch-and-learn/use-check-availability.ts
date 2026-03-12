import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { WatchAndLearnConfig } from 'services/watch-and-learn/config';


async function checkAvailability() {
  const res = await client.get(WatchAndLearnConfig.checkAvailability);

  return res.data as { data: { is_available: boolean }};
}

function useCheckWlAvailability() {
  return useQuery({
    queryKey: [QUERY_KEYS.wlAvailability],
    queryFn: checkAvailability,
  });
}

export default useCheckWlAvailability;
