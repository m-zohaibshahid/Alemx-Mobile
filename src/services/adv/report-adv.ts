import client from 'lib/utils/client';
import { AdvConfig } from './config';

export async function reportAdv(data: { report: string; post_id: number }) {
  const res = await client.post(AdvConfig.reportAdv, JSON.stringify(data));
  return res;
}
