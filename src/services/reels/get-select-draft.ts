import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { SELECT_DRAFT_LIMIT } from 'lib/constants/pagination';
import { SelectDraftData } from 'types/services/reels';
import { ReelsConfig } from './config';
import useUser from 'store/user';

async function fetchSelectDraft({
  pageParam
}: {
  pageParam: number;
}): Promise<SelectDraftData> {
  const res = await client.get(
    `${ReelsConfig.selectDraft}?limit=${SELECT_DRAFT_LIMIT}0&page=${
      pageParam || 1
    }`
  );

  return res.data as SelectDraftData;
}

function useSelectDraft() {
  const user = useUser(state => state.user);

  return useInfiniteQuery<SelectDraftData, Error>({
    queryKey: [QUERY_KEYS.getSelectDraft, user?.id],
    queryFn: async ({ pageParam }) =>
      fetchSelectDraft({ pageParam: (pageParam as number) || 1 }),
    getNextPageParam: (_lastPage, allPages) => {
      return allPages.length + 1;
    },
    initialPageParam: 1,
    enabled: !!user?.id,
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    retry: 3
  });
}

function useRefetchSelectDraft() {
  const query = useSelectDraft();

  const refetchSelectDraft = async () => {
    try {
      const result = await query.refetch();

      return result;
    } catch (error) {
      console.error('Failed to refetch select draft:', error);
      throw error;
    }
  };

  return {
    ...query,
    refetchSelectDraft
  };
}

export default useRefetchSelectDraft;
