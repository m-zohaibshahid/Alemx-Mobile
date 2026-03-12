import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from '@app/lib/constants/query-keys';
import { getUserCardsApi } from 'wallet/WalletApi';

export const useStrigaCards = () =>
  useQuery({
    queryKey: [QUERY_KEYS.strigaCards],
    queryFn: () => getUserCardsApi(),
    staleTime: 60 * 1000,
    refetchOnMount: true
  });