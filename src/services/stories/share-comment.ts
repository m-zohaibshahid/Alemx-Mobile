import client from 'lib/utils/client';
import { StoryConfig } from './config';

export interface ShareStoryCommentParams {
  comment_id: number;
  user_ids?: string[];
  group_ids?: string[];
}

export interface ShareStoryCommentResponse {
  success: boolean;
  data: {
    shared_to_users: number;
    shared_to_groups: number;
    url: string;
  };
}

export async function shareStoryComment(params: ShareStoryCommentParams) {
  const res = await client.post<ShareStoryCommentResponse>(StoryConfig.shareComment, params);
  return res.data;
}
