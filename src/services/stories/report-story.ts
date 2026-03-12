import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function reportStory(data: {
  content_type: string;
  content_id: number;
  report: string;
}) {
  console.log('🚀 [API] Reporting Story Content:', data);
  const res = await client.post(StoryConfig.reportStory, data);
  return res.data;
}
