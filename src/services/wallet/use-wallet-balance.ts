import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { GetWalletBalanceResponse } from 'types/services/wallet';
import { WalletConfig } from './config';

async function fetchWalletBalance() {
  const res = await client.get(WalletConfig.balance);
  return res.data as GetWalletBalanceResponse;
}

function useWalletBalance() {
  return useQuery({
    queryKey: [QUERY_KEYS.walletBalance],
    queryFn: fetchWalletBalance,
    refetchInterval: 5000, // optional, auto-refresh every 5s
    staleTime: 10000, // optional, cache data for 10s
    retry: 1, // optional, retry once on failure
  });
}

export default useWalletBalance;
