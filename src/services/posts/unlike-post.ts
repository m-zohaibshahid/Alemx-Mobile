import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function unlikePost(postId: number) {
  try {
    const res = await client.delete(`${PostConfig.unlikePost}?post_id=${postId}`);
    return res.data;
  } catch (error: any) {
    console.log('❌ [UNLIKE_POST] Error:', {
      postId,
      status: error?.response?.status,
      message: error?.response?.data?.message || error?.message,
      data: error?.response?.data
    });
    console.log('========================================');
    throw error;
  }
}
