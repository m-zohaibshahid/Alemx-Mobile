import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { SearchUsersResponse } from 'types/services/user';

async function getSavedSearchResults() {
  const res = await client.get(UserConfig.savedSearches);

  return res.data as SearchUsersResponse;
}

function useSavedSearchResults(isOpen: boolean) {
  return useQuery({
    queryKey: [QUERY_KEYS.savedSearch],
    queryFn: getSavedSearchResults,
    enabled: isOpen,
    staleTime: 30000, // Consider data fresh for 30 seconds
    gcTime: 60000, // Keep in cache for 1 minute
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnMount: false, // Don't refetch on mount if data exists
  });
}

export default useSavedSearchResults;
