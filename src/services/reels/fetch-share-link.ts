import client from 'lib/utils/client';
import { ReelsConfig } from './config';
import { getAccessToken } from 'lib/utils/user';

export async function fetchShareReelLink(reel_id: string) {
  const res = await client.get(`${ReelsConfig.shareLink}${reel_id}`);
  return res.data as {
    success: boolean;
    data: {
      url: string;
    };
  };
}

export async function fetchShareReelLinkToStory({
  reel_id,
  additional_text,
  x_coordinate,
  y_coordinate
}: {
  reel_id: string;
  additional_text: string;
  x_coordinate: number;
  y_coordinate: number;
}) {
  const data = {
    reel_id,
    additional_text,
    allow_comments: true,
    x_coordinate: x_coordinate || 0,
    y_coordinate: y_coordinate || 0
  };
  const accessToken = getAccessToken();
  console.log('data', data, accessToken);
  const res = await client.post(`${ReelsConfig.shareLinkToStory}`, data, {
    headers: {
      'x-token': accessToken,
      'Content-Type': 'application/json'
    }
  });
  return res.data as {
    success: boolean;
    data: {
      url: string;
    };
  };
}

export async function fetchStoryById(story_id: string) {
  const res = await client.get(`${ReelsConfig.getStoryById}${story_id}`);
  return res.data as {
    success: boolean;
    data: {
      url: string;
    };
  };
}
