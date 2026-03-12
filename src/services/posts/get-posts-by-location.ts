import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
import { PostsByLocationData } from 'types/services/posts';
import { PostConfig } from './config';

export interface PostsByLocationParams {
  sort?: 'recent' | 'top';
  limit?: number;
  page?: number;
  location_id?: number;
  city?: string;
  state?: string;
  country?: string;
  name?: string;
}

async function fetchPostsByLocation({
  pageParam,
  params
}: {
  pageParam: number;
  params?: PostsByLocationParams;
}): Promise<PostsByLocationData> {
  const res = await client.get(PostConfig.postByLocation, {
    params: {
      limit: params?.limit || POSTS_USERS_LIMIT,
      page: pageParam || 1,
      sort: params?.sort || 'recent',
      ...(params?.location_id && { location_id: params.location_id }),
      ...(params?.city && { city: params.city }),
      ...(params?.state && { state: params.state }),
      ...(params?.country && { country: params.country }),
      ...(params?.name && { name: params.name }),
    }
  });

  return res.data as PostsByLocationData;
}

function usePostsByLocation(params?: PostsByLocationParams) {
  return useInfiniteQuery<PostsByLocationData, Error>({
    queryKey: [QUERY_KEYS.postsByLocation, params],
    queryFn: async ({ pageParam }: { pageParam: number }) =>
      fetchPostsByLocation({ pageParam: pageParam || 1, params }),
    getNextPageParam: (lastPage: PostsByLocationData, allPages: PostsByLocationData[]) => {
      if (!lastPage || lastPage.data.posts.length < (params?.limit || POSTS_USERS_LIMIT))
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1
  });
}

function useRefetchPostsByLocation(params?: PostsByLocationParams) {
  const query = usePostsByLocation(params);

  const refetchPostsByLocation = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.log('error in refetchPostsByLocation', error);
    }
  };

  return {
    ...query,
    refetchPostsByLocation
  };
}

export default useRefetchPostsByLocation;
