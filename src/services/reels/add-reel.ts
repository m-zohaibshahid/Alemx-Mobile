import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function addReel(formData: FormData) {
  const res = await client.post(ReelsConfig.createReel, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    maxContentLength: Infinity,
    maxBodyLength: Infinity
  });
  return res;
}
