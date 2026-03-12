import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { OnePostData } from 'types/services/posts';
import { PostConfig } from './config';

export async function getOnePost(post_id: number): Promise<OnePostData> {
try {
    const res = await client.get(`${PostConfig.getOnePost}/${post_id}`);
    console.log('📌 API Response: Get One Post:', JSON.stringify(res.data, null, 2));
    return res.data;
} catch (error) {
  throw error;
}
}
