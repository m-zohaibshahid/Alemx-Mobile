import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { PostConfig } from './config';

export async function deletePostComment(comment_id: number) {
  const res = await client.delete(`${PostConfig.deleteComment}${comment_id}`);
  return res.data;
}
