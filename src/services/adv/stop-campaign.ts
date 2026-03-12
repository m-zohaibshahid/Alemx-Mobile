import client from 'lib/utils/client';
import { AdvConfig } from './config';

export async function stopCampaign(id: number) {
  const res = await client.post(`${AdvConfig.stopCampaign}${id}`);
  return res;
}
