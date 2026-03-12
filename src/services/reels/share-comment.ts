import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export interface ShareReelCommentParams {
  comment_id: number;
  user_ids?: string[];
  group_ids?: string[];
}

export interface ShareReelCommentResponse {
  success: boolean;
  data: {
    shared_to_users: number;
    shared_to_groups: number;
    url: string;
  };
}

export async function shareReelComment(params: ShareReelCommentParams) {
  const res = await client.post<ShareReelCommentResponse>(ReelsConfig.shareComment, params);
  return res.data;
}
