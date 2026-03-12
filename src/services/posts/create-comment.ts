import client from 'lib/utils/client';
import { PostConfig } from './config';

export interface CreatePostCommentPayload {
  post_id: number;
  content: string;
  /**
   * New upload pipeline uses generic "media" IDs.
   * Backend might still expect legacy fields like image_id / image_ids,
   * so we support all of them in the payload for maximum compatibility.
   */
  media_ids?: number[];
  image_ids?: number[];
  image_id?: number;
}

export async function createPostComment(data: CreatePostCommentPayload) {
  const res = await client.post(PostConfig.postCreateComment, data);
  return res.data;
}
