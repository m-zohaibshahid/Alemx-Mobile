import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { AdvertsConfig } from 'services/adverts/config';
import type { GetAdvertsResponse } from 'types/services/adverts';


async function fetchAdverts() {
  const res = await client.get(AdvertsConfig.adverts);

  return res.data as GetAdvertsResponse;
}

function useAdverts() {
  return useQuery({
    queryKey: [QUERY_KEYS.adverts],
    queryFn: fetchAdverts,
  });
}

export default useAdverts;
