import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function reportPost(data: {
  content_type: string;
  content_id: number;
  report: string;
}) {
  console.log('🚀 [API] Reporting Post/Comment Content:', data);
  const res = await client.post(PostConfig.reportPost, data);
  return res.data;
}
