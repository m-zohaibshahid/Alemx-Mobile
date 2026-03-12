import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { PostConfig } from './config';

export interface ReactionsPost {
  reactions_count: number;
  reactions: ReactionPostItem[];
  my_reaction: string | null;
}

export interface ReactionPostItem {
  reaction: string;
  reaction_count: number;
}

async function getReactionsPost(postId: number) {
  const res = await client.get(`${PostConfig.getReactionsPost}${postId}`);

  if (res.data.success === false) {
    return {
      reactions_count: 0,
      reactions: [],
      my_reaction: null
    };
  }

  return res.data as ReactionsPost;
}

function useReactionsPost(postId: number) {
  return useQuery({
    queryKey: [QUERY_KEYS.getReactionsPost, postId],
    queryFn: () => getReactionsPost(postId),
    enabled: !!postId
  });
}

export default useReactionsPost;
