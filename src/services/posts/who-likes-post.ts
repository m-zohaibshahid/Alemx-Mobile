import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { PostConfig } from './config';

export interface WhoLikesPostData {
  user_id: string;
  username: string;
  nickname: string;
  profile_photo: string;
}

async function getWhoLikesPost(postId: string) {
  const res = await client.get(`${PostConfig.whoLikesPost}${postId}`);
console.log("❤️❤️❤️❤️❤️❤️❤️❤️❤️❤️liked post user data",res.data)
  if (res.data.status_code === 404) {
    return {
      data: []
    };
  }

  return res.data as {
    data: WhoLikesPostData[];
  };
}

function useWhoLikesPost(postId: string, enabled: boolean) {
  return useQuery({
    queryKey: [QUERY_KEYS.whoLikesPost, postId],
    queryFn: () => getWhoLikesPost(postId),
    enabled: !!postId && enabled
  });
}

export default useWhoLikesPost;
