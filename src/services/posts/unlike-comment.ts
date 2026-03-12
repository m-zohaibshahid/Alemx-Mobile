import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function unlikePostComment(comment_id: number) {
  const res = await client.post(
    `${PostConfig.unlikePostComment}?comment_id=${comment_id}`
  );
  return res.data;
}
