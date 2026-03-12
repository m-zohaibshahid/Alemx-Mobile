import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function saveStoryToDevice(data: {
    story_id: string;
    save_to_device: boolean;
}) {
    const res = await client.put(`stories/${data.story_id}${StoryConfig.saveToDeviceStory}`, {
        save_to_device: data.save_to_device,
    });
    return res.data;
}
