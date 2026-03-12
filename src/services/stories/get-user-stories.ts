import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { StoryConfig } from './config';

export interface Follower {
  user_id: string;
  username: string;
  profile_photo: string;
  is_active: boolean;
  is_blocked: boolean;
}

export interface BlockAccessUserList {
  followers: Follower[];
}

async function getUserBlockAccess(storyId: string) {
  const res = await client.get(`${StoryConfig.getUserBlockStories}${storyId}`);

  if (res.data.success === false) {
    return { followers: [] };
  }

  return res.data as BlockAccessUserList;
}

function useUserBlockAccess(storyId: string) {
  return useQuery<BlockAccessUserList, Error>({
    queryKey: [QUERY_KEYS.getStories],
    queryFn: () => getUserBlockAccess(storyId)
  });
}

export default useUserBlockAccess;
