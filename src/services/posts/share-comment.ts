import client from 'lib/utils/client';
import { PostConfig } from './config';

export interface SharePostCommentParams {
  comment_id: number;
  user_ids?: string[];
  group_ids?: string[];
}

export interface SharePostCommentResponse {
  success: boolean;
  data: {
    shared_to_users: number;
    shared_to_groups: number;
    url: string;
  };
}

export async function sharePostComment(params: SharePostCommentParams) {
  const res = await client.post<SharePostCommentResponse>(PostConfig.shareComment, params);
  return res.data;
}
