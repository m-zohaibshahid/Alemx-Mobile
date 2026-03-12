import client from 'lib/utils/client';
import { AdvConfig } from './config';
import type { EditAdvDataSend } from 'types/services/adv';

export async function editAdv(data: EditAdvDataSend, id: number) {
  const res = await client.patch(
    `${AdvConfig.editAdv}${id}`,
    JSON.stringify(data)
  );
  return res;
}
