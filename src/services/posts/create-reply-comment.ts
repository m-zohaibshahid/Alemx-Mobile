import client from 'lib/utils/client';
import { PostConfig } from './config';

export interface CreateReplyPostCommentPayload {
  post_id: number;
  content: string;
  comment_id: number;
  media_ids?: number[];
  image_ids?: number[];
  image_id?: number;
}

export async function createReplyPostComment(data: CreateReplyPostCommentPayload) {
  const res = await client.post(PostConfig.postCreateReplyComment, data);
  return res.data;
}
