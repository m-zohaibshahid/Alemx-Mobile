import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function reportReel(data: {
  content_type: string;
  content_id: number;
  report: string;
}) {
  try {
    console.log('🚀 [API] Reporting Reel Content:', data);
    const res = await client.post(ReelsConfig.reportReel, data);
    console.log('🚀 [API] Reporting Reel Content Response:', res.data);
    return res.data;
  } catch (error) {
    console.error('🚀 [API] Reporting Reel Content Error:', error);
    throw error;
  }
}
