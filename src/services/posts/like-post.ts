import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function likePost(postId: number) {
  try {
    const res = await client.post(`${PostConfig.likePost}?post_id=${postId}`);
    return res.data;
  } catch (error: any) {
    console.log('❌ [LIKE_POST] Error:', {
      postId,
      status: error?.response?.status,
      message: error?.response?.data?.message || error?.message,
      data: error?.response?.data
    });
    throw error;
  }
}
