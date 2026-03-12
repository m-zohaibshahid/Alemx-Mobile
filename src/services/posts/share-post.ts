import client from 'lib/utils/client';
import { PostConfig } from './config';

interface SharePostParams {
    post_id: string;
    user_ids?: string[];
    group_ids?: string[];
}

export async function sharePost(params: SharePostParams) {
    console.log('Sharing post:', params);
    const res = await client.post(PostConfig.sharePost, params);
    return res.data;
}
