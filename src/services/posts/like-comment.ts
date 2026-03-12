import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { PostConfig } from './config';

export async function likePostComment(comment_id: number) {
  const res = await client.post(
    `${PostConfig.likePostComment}?comment_id=${comment_id}`
  );
  return res.data;
}
