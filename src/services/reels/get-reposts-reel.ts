import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function getRepostsReel(reelId: string) {
  const res = await client.get(`${ReelsConfig.getRepostsReel}${reelId}`);

  return res.data as {
    success: boolean;
    data: {
      is_following: boolean;
      is_follower: boolean;
      user: {
        id: number;
        user_id: string;
        username: string;
        nickname: string;
        profile_photo: string;
      };
    }[];
  };
}
