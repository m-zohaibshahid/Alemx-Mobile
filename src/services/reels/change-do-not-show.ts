import client from 'lib/utils/client';

import { ReelsConfig } from './config';

export async function changeDoNotShow(formData: FormData) {
  const res = await client.patch(`${ReelsConfig.changeBlockPeople}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });

  return res.data;
}
