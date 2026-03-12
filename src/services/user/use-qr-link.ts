import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { GetQRResponse } from 'types/services/user';


async function getQRLink() {
  const res = await client.get(UserConfig.qrShare);

  return res.data as GetQRResponse;
}

function useQRLink() {
  return useQuery({
    queryKey: [QUERY_KEYS.getQR],
    queryFn: getQRLink,
  });
}

export default useQRLink;
