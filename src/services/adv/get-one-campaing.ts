import client from 'lib/utils/client';
import type { GetOneAdv } from 'types/services/adv';

import { AdvConfig } from './config';

export async function getOneCampaing(id: number): Promise<GetOneAdv> {
  const res = await client.get(`${AdvConfig.getOneCampaign}${id}`);
  return res.data;
}
