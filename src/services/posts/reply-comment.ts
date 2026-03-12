import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import { PostConfig } from './config';

import client from 'lib/utils/client';

export async function replyComment(comment_id: number, page: number) {
  const res = await client.get(
    `${PostConfig.replyComments}${comment_id}?page=${page}&limit=${REPLY_COMMENTS_LIMIT}`
  );
  return res;
}
