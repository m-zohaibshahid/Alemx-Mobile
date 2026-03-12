import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { GetPublicProfileResponse } from 'types/services/user';

async function getProfileById({ id, save }: { id: string; save?: boolean }) {
  try {
    const res = await client.get(`${UserConfig.profile}/${id}`, {
      params: {
        save_result: save
      }
    });

    const { data, success, is_blocked, blocked_by } =
      res.data as GetPublicProfileResponse;

    if (!success) {
      throw new Error('Failed to fetch profile');
    }

    return {
      ...data,
      is_blocked,
      blocked_by
    };
  } catch (error) {
    console.log('error:', error);
    throw error;
  }
}

function useProfileById({
  id,
  save,
  enabled = true
}: {
  id: string;
  save?: boolean;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: [`${QUERY_KEYS.profileById}-${id}`],
    queryFn: () => getProfileById({ id, save }),
    enabled: !!id && enabled
  });
}

export default useProfileById;
