import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';

async function getCustomLink() {
  const res = await client.get(UserConfig.getCustomLink);

  if (res.data.success === false) {
    return null;
  }

  return res.data as {
    link_url: string;
    id: number;
    profile_id: number;
    link_type: string;
  };
}

function useCustomLink() {
  return useQuery({
    queryKey: [QUERY_KEYS.customLink],
    queryFn: getCustomLink
  });
}

export default useCustomLink;
