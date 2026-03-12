import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import WalletConfig from 'services/wallet/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { GetTransactionsResponse } from 'types/services/wallet';


async function fetchTransactions({ pageParam }: { pageParam: number }) {
  const limit = 100;

  const res = await client.get(WalletConfig.transactions, {
    params: {
      limit,
      last_key: pageParam ?? '',
    },
  });

  return res.data as GetTransactionsResponse;
}

function useTransactions({ refetchInterval = 5000 }: { refetchInterval?: number | false } = {}) {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.transactions],
    queryFn: fetchTransactions,
    refetchInterval,
    getNextPageParam: ({ data }, _, lastPageParam) => {
      if (!data.last_key) return undefined;

      return lastPageParam + 1;
    },
    initialPageParam: 0,
  });
}

export default useTransactions;
