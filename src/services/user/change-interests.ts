import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function changeInterestsUser(data: { interests: string[] }) {
  const res = await client.patch(UserConfig.changeInterests, data);
  return res.data;
}
