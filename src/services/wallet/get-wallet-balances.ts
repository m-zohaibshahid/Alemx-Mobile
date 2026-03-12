/**
 * ✅ Unified Balances API (wallet/unified-balances) - TanStack Query Hook
 *
 * Returns detailed balances for ALL assets (fiat + crypto) from the wallet.
 *
 * Example usage:
 * const { data, isLoading, error } = useUnifiedBalances();
 *
 * UI access:
 * data?.balances → array of asset balances
 * data?.total_portfolio_usd → total portfolio value in USD (string)
 */

import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { WalletBalanceResponse } from 'types/services/wallet';

/**
 * Fetch all unified balances from wallet API.
 *
 * GET /wallet/unified-balances
 */
export async function getWalletBalance(): Promise<WalletBalanceResponse> {
  try {
    const res = await client.get('/wallet/unified-balances');
    return res.data as WalletBalanceResponse;
  } catch (error: any) {
    console.error('Failed to fetch wallet balance', {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data
    });
    // Re-throw so React Query can surface the error state / retries
    throw error;
  }
}

/**
 * ✅ TanStack Query Hook for wallet/unified-balances
 *
 * Features:
 * - Caches balances for 60s by default
 * - Refetches on reconnect
 * - Optional auto-refetch interval
 */
export function useWalletBalances(options?: {
  enabled?: boolean;
  staleTime?: number;
  refetchInterval?: number;
}) {
  return useQuery({
    queryKey: [QUERY_KEYS.unifiedWalletBalances],
    queryFn: getWalletBalance,

    // Default cache time (can be overridden)
    staleTime: options?.staleTime ??5 * 60 * 1000,

    // Don't refetch on window focus (prevents reload when switching tabs)
    // refetchOnWindowFocus: false,
    
    // Refetch on reconnect (network recovery)
    refetchOnReconnect: true,
    
    // Optional auto-refetch interval
    // refetchInterval: options?.refetchInterval,
    
    // Allow disabling query
    enabled: options?.enabled ?? true,
    
    // Retry on failure - set to 0 so API is called only once on error
    retry: 0,
    
    // Keep previous data while refetching (prevents showing 0 during refetch)
    placeholderData: (previousData) => previousData
  });
}


