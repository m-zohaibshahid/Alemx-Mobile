import client from 'lib/utils/client';
import { AdvConfig } from './config';

export async function campaignView(id: number) {
  const res = await client.post(`${AdvConfig.campaignView}${id}`);
  return res;
}
