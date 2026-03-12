import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function editReel(reelId: string, formData: FormData) {
  const res = await client.patch(`${ReelsConfig.editReel}${reelId}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return res;
}
