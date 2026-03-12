import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POST_SEARCH_LIMIT, POSTS_USERS_LIMIT } from 'lib/constants/pagination';
import type { SearchPostsData } from 'types/services/posts';
import type { SearchParams } from 'types/services/search';

import { PostConfig } from './config';

async function fetchSearchPosts({
  pageParam,
  params
}: {
  pageParam: number;
  params: SearchParams;
}): Promise<SearchPostsData> {
  const {
    searchText,
    limit = POST_SEARCH_LIMIT,
    sortBy = 'relevance',
    datePosted = 'anytime',
    locationType = 'global',
    accountType = 'everyone',
    contentType = 'all',
    locationCountry,
    locationCity,
    locationState,
    userLat,
    userLng,
    radiusKm
  } = params;

  const res = await client.get(PostConfig.feedSearch, {
    params: {
      search_text: searchText || undefined,
      limit,
      page: pageParam,
      sort_by: sortBy,
      date_posted: datePosted,
      location_type: locationType,
      account_type: accountType,
      content_type: contentType,
      location_country: locationCountry,
      location_city: locationCity,
      location_state: locationState,
      user_lat: userLat,
      user_lng: userLng,
      radius_km: radiusKm
    }
  });
  console.log("res.data>>>>>>>>>>>", res.data)
  return res.data as SearchPostsData;
}

function useSearchPosts(params: SearchParams, alwaysEnabled: boolean = false) {
  return useInfiniteQuery<SearchPostsData, Error>({
    queryKey: [QUERY_KEYS.getSearchPosts, params],
    queryFn: async ({ pageParam }) =>
      fetchSearchPosts({ pageParam: (pageParam as number) || 1, params }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.posts.data.length < (params.limit || POSTS_USERS_LIMIT))
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    enabled: alwaysEnabled || !!params.searchText
  });
}

function useRefetchSearchPosts(params: SearchParams, alwaysEnabled: boolean = false) {
  const query = useSearchPosts(params, alwaysEnabled);

  const refetchSearchPosts = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch search posts:', error);
    }
  };

  return {
    ...query,
    refetchSearchPosts
  };
}

export default useRefetchSearchPosts;
export { useSearchPosts };
