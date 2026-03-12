import { PostConfig } from './config';

import client from 'lib/utils/client';

export async function uploadCommentsImage(formData: FormData) {
  const res = await client.post(`${PostConfig.commentUploadImage}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return res;
}
