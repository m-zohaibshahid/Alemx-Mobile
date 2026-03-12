import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import type { GetPublicProfileResponse } from 'types/services/user';

export async function getProfileForChat({
  id,
  save
}: {
  id: string;
  save?: boolean;
}) {
  const res = await client.get(`${UserConfig.profile}/${id}`, {
    params: {
      save_result: save
    }
  });

  return res.data as GetPublicProfileResponse;
}
