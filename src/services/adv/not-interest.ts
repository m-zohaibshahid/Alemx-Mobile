import client from 'lib/utils/client';
import { AdvConfig } from './config';

export async function notInterest(id: number) {
  const res = await client.post(`${AdvConfig.notInterest}${id}`);
  return res;
}
