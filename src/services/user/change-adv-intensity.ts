import client from 'lib/utils/client';

import { UserConfig } from 'services/user/config';

import type { User } from 'types/base/User';
import type { UserIntensityData } from 'types/services/user';

export async function changeAdvIntensity(type: UserIntensityData) {
  const res = await client.patch(`${UserConfig.changeAdvIntensity}${type}`);
  return res.data as User;
}
