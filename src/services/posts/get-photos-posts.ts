// import { useInfiniteQuery } from '@tanstack/react-query';
// import client from 'lib/utils/client';
// import { PostConfig } from './config';
// import { QUERY_KEYS } from 'lib/constants/query-keys';
// import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
// import { PostData } from 'types/services/posts';

// async function fetchPhotosPosts({
//   pageParam
// }: {
//   pageParam: number;
// }): Promise<PostData[]> {
//   const res = await client.get(PostConfig.photosPosts, {
//     params: {
//       limit: POSTS_USERS_LIMIT,
//       page: pageParam || 1,
//     }
//   });

//   return res.data as PostData[];
// }

// function usePhotosPosts(selectedTabId: number, PROFILE_TAB_BTNS: any) {
//   return useInfiniteQuery<PostData[], Error>({
//     queryKey: [QUERY_KEYS.photosPosts],
//     queryFn: async ({ pageParam }) =>
//       fetchPhotosPosts({ pageParam: (pageParam as number) || 1 }),
//     getNextPageParam: (lastPage, allPages) => {
//       if (!lastPage || lastPage.length < POSTS_USERS_LIMIT) return undefined;
//       return allPages.length + 1;
//     },
//     initialPageParam: 1,
//     enabled: selectedTabId === PROFILE_TAB_BTNS[2]?.id
//   });
// }

// function useRefetchPhotosPosts(selectedTabId: number, PROFILE_TAB_BTNS: any) {
//   const query = usePhotosPosts(selectedTabId, PROFILE_TAB_BTNS);

//   const refetchPhotosPosts = async () => {
//     try {
//       await query.refetch();
//     } catch (error) {
//       console.error('Failed to refetch photos:', error);
//     }
//   };

//   return {
//     ...query,
//     refetchPhotosPosts
//   };
// }

// export default useRefetchPhotosPosts;

import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { PostConfig } from './config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
import { PostData } from 'types/services/posts';

async function fetchPhotosPosts({
  pageParam,
  userId
}: {
  pageParam: number;
  userId?: number | string;
}): Promise<PostData[]> {
  const res = await client.get(PostConfig.photosPosts, {
    params: {
      limit: POSTS_USERS_LIMIT,
      page: pageParam || 1,
      user_id: userId
    }
  });

  return res.data as PostData[];
}

function usePhotosPosts(
  selectedTabId: number,
  PROFILE_TAB_BTNS: any,
  userId?: number | string,
  isPublic: boolean = false
) {
  return useInfiniteQuery<PostData[], Error>({
    queryKey: [QUERY_KEYS.photosPosts, userId],
    queryFn: async ({ pageParam }) =>
      fetchPhotosPosts({ pageParam: (pageParam as number) || 1, userId }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.length < POSTS_USERS_LIMIT) return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    enabled: selectedTabId === PROFILE_TAB_BTNS[isPublic ? 1 : 2]?.id
  });
}

function useRefetchPhotosPosts(
  selectedTabId: number,
  PROFILE_TAB_BTNS: any,
  userId?: number | string,
  isPublic: boolean = false
) {
  const query = usePhotosPosts(
    selectedTabId,
    PROFILE_TAB_BTNS,
    userId,
    isPublic
  );

  const refetchPhotosPosts = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch photos:', error);
    }
  };

  return {
    ...query,
    refetchPhotosPosts
  };
}

export default useRefetchPhotosPosts;
