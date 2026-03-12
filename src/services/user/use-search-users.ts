import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import type { SearchUsersResponse } from 'types/services/user';

import type { SearchParams } from 'types/services/search';

async function fetchUsers({
  pageParam,
  params
}: {
  pageParam: number;
  params: SearchParams;
}) {
  try {
    const {
      searchText,
      limit = SEARCH_USERS_LIMIT,
      locationType = 'global',
      locationCountry,
      locationCity,
      locationState,
      userLat,
      userLng,
      radiusKm = 50,
      gender = 'any',
      minAge,
      maxAge,
      accountType = 'everyone',
      sortBy = 'relevance'
    } = params;

    const res = await client.get(UserConfig.searchUsers, {
      params: {
        keyword: searchText || '',
        limit,
        page: pageParam || 1,
        location_type: locationType,
        location_country: locationCountry,
        location_city: locationCity,
        location_state: locationState,
        user_lat: userLat,
        user_lng: userLng,
        radius_km: radiusKm,
        gender,
        min_age: minAge,
        max_age: maxAge,
        account_type: accountType,
        sort_by: sortBy
      }
    });

    if (!res?.data?.success) {
      throw new Error(res?.data?.error || 'Server error');
    }

    return res.data;
  } catch (error: any) {
    if (error?.response) {
      const status = error.response.status;
      const message =
        error.response.data?.error ||
        error.response.data?.message ||
        'Server error';

      throw new Error(`Server error (${status}): ${message}`);
    }

    if (error?.request) {
      throw new Error('Network error: Unable to connect to server');
    }

    throw error;
  }
}


function useSearchUsers(params: SearchParams, alwaysEnabled?: boolean) {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.searchUsers, params],
    queryFn: ({ pageParam }) =>
      fetchUsers({ pageParam: pageParam as number, params }),
    getNextPageParam: (lastPage, _, lastPageParam) => {
      const users = lastPage?.data?.users;

      if (!users || users.length < SEARCH_USERS_LIMIT) {
        return undefined;
      }

      return lastPageParam + 1;
    },
    initialPageParam: 1,
    enabled: alwaysEnabled || !!params.searchText,
    retry: 2,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000
  });
}

export default useSearchUsers;
