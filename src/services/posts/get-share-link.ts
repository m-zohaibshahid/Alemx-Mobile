import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function fetchSharePostLink(post_id: string) {
  const res = await client.get(`${PostConfig.shareLink}${post_id}`);
  return res.data as {
    success: boolean;
    data: {
      url: string;
    };
  };
}
