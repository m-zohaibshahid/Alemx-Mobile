import client from 'lib/utils/client';
import type { AddAdvDataSend } from 'types/services/adv';

import { AdvConfig } from './config';

export async function createAdv(data: AddAdvDataSend) {
  const res = await client.post(AdvConfig.createAdv, JSON.stringify(data));
  return res;
}
