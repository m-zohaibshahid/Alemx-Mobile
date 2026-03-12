import client from 'lib/utils/client';

import type { EditPostDataSend } from 'types/services/post';

import { PostConfig } from './config';

export async function editPost(data: EditPostDataSend, id: number) {
  console.log('😍😍😍😍😍😍😍😍data', data);
  console.log('😍😍😍😍😍😍id', id);
  const res = await client.patch(
    `${PostConfig.editPost}/${id}`,
    JSON.stringify(data)
  );
  return res;
}
