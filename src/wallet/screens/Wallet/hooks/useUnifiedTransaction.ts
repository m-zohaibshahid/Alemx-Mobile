import { useInfiniteQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@app/lib/constants/query-keys';
import { getUnifiedTransactionsApi } from 'wallet/WalletApi';


type TxResponse = {
  data?: {
    transactions?: any[];
  };
  transactions?: any[];
  total?: number;
  count?: number;
};

export const useUnifiedTransactions = (tx_type?: string | string[] | null) =>
  useInfiniteQuery<TxResponse>({
    queryKey: [QUERY_KEYS.unifiedTransactions, tx_type],
    queryFn: ({ pageParam }) =>
      getUnifiedTransactionsApi({
        limit: 10,
        offset: Number(pageParam ?? 0),
        tx_type
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      const total = lastPage?.total ?? lastPage?.count ?? 0;
      const fetched = pages.reduce((acc, p) => {
        const arr = p?.data?.transactions ?? p?.transactions ?? [];
        return acc + (Array.isArray(arr) ? arr.length : 0);
      }, 0);
      if (fetched >= total) return undefined;
      return fetched;
    },
    refetchOnWindowFocus: false
  });