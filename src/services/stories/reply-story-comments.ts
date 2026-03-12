import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';

import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function replyStoryComment(comment_id: number, page: number) {
  const res = await client.get(
    `${StoryConfig.getStoryReplyComments}${comment_id}?page=${page}&limit=${REPLY_COMMENTS_LIMIT}`
  );
  return res;
}
