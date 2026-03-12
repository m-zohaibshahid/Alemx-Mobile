/**
 * Wallet Balances API - Get wallet balances
 * 
 * GET /wallet/balances
 * 
 * Returns balances for wallet assets
 */

import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { WalletConfig } from './config';
import type { GetWalletBalanceResponse } from 'types/services/wallet';

/**
 * Fetch wallet balances from API
 */
export async function getWalletBalances(): Promise<GetWalletBalanceResponse> {
  try {
    const res = await client.get(WalletConfig.walletBalances);
    return res.data as GetWalletBalanceResponse;
  } catch (error: any) {
    console.log('🔵 [getWalletBalances] Error:', error);
    console.error({
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data
    });
    throw error;
  }
}

/**
 * TanStack Query Hook for wallet balances
 */
export function useWalletBalancesApi(options?: {
  enabled?: boolean;
  staleTime?: number;
}) {
  return useQuery({
    queryKey: [QUERY_KEYS.walletBalances],
    queryFn: getWalletBalances,
    staleTime: options?.staleTime ?? 5 * 60 * 1000,
    enabled: options?.enabled ?? true,
    retry: 1,
  });
}
