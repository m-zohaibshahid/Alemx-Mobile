import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function repostStory(data: {
    story_id: string;
    repost_caption: string;
    repost_text_x: number;
    repost_text_y: number;
}) {
    const res = await client.post(StoryConfig.repostStory, data);
    return res.data;
}
