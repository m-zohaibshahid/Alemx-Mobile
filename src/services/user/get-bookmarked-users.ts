import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
import { UserConfig } from './config';

export interface BookmarkedUser {
  id: number;
  user_id: string;
  username: string;
  nickname: string;
  profile_photo: string;
  is_following?: boolean;
  is_follower?: boolean;
  is_bookmarked?: boolean;
}

export interface BookmarkedUsersResponse {
  success: boolean;
  data: {
    users: BookmarkedUser[];
  };
  message?: string;
}

async function fetchBookmarkedUsers({
  pageParam
}: {
  pageParam: number;
}): Promise<BookmarkedUsersResponse> {
  try {
    // Use /user/bookmarks endpoint as per API specification
    const res = await client.get(`${UserConfig.bookmarks}`, {
      params: {
        limit: POSTS_USERS_LIMIT,
        page: pageParam || 1
      }
    });

    if (!res || !res.data) {
      return {
        success: false,
        data: { users: [] }
      };
    }

    if (res.data.success === false) {
      return {
        success: false,
        data: { users: [] }
      };
    }

    // API might return users directly or in a data property
    const users = res.data.data?.users || res.data.users || [];

    return {
      success: res.data.success !== false,
      data: {
        users: Array.isArray(users) ? users : []
      }
    };
  } catch (error) {
    console.error('[fetchBookmarkedUsers] Error:', error);
    return {
      success: false,
      data: { users: [] }
    };
  }
}

function useBookmarkedUsers() {
  return useInfiniteQuery<BookmarkedUsersResponse, Error>({
    queryKey: [QUERY_KEYS.bookmarkedUsers],
    queryFn: async ({ pageParam }) => {
      const result = await fetchBookmarkedUsers({
        pageParam: (pageParam as number) || 1
      });
      return result;
    },
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || !lastPage.data) return undefined;
      
      const users = lastPage.data.users || [];
      
      if (users.length === 0 || users.length < POSTS_USERS_LIMIT) {
        return undefined;
      }
      
      return allPages.length + 1;
    },
    initialPageParam: 1,
    retry: 2,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000
  });
}

export default useBookmarkedUsers;

