import client from 'lib/utils/client';
import { ReelsConfig } from './config';

interface CreateReplyCommentData {
  reel_id: string;
  comment_id: number;
  content?: string;
  image_id?: number;
}

export async function createReplyReelsComment(data: CreateReplyCommentData) {
  const res = await client.post(ReelsConfig.createReplyReelsComment, data);
  return res.data;
}
