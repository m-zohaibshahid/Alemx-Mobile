import { PostConfig } from './config';
import { getAccessToken } from 'lib/utils/user';
import client from 'lib/utils/client';

export async function uploadPostImage(formData: FormData) {
  const res = await client.post(`${PostConfig.uploadImage}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return res;
}
