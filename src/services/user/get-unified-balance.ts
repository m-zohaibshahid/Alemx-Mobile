/**
 * ✅ Unified Balance API - TanStack Query with Caching
 * 
 * Fetches user's total balance across all assets
 * 
 * Features:
 * - Automatic caching (30 seconds stale time for real-time balance)
 * - Type-safe
 * - Auto-refetch on focus
 * - Background sync
 * 
 * Usage:
 * const { data, isLoading, refetch } = useUnifiedBalance();
 */

import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { UserConfig } from './config';
import type { UnifiedBalanceResponse } from 'types/services/wallet';

/**
 * Fetch unified balance from API
 */
export async function getUnifiedBalance(): Promise<UnifiedBalanceResponse> {
  const res = await client.get(UserConfig.unifiedBalance);
  return res.data as UnifiedBalanceResponse;
}

/**
 * ✅ TanStack Query Hook - Automatic Caching!
 * 
 * Fetches user's unified balance across all assets
 * 
 * @param options - Additional query options
 * 
 * @example
 * // Basic usage
 * const { data, isLoading, error } = useUnifiedBalance();
 * 
 * @example
 * // With manual refetch
 * const { data, refetch, isFetching } = useUnifiedBalance();
 * 
 * @example
 * // With custom stale time
 * const { data } = useUnifiedBalance({ staleTime: 60 * 1000 });
 * 
 * @example
 * // Conditional fetching (only when logged in)
 * const { data } = useUnifiedBalance({ enabled: !!userId });
 */
export function useUnifiedBalance(
  options?: {
    enabled?: boolean;
    staleTime?: number;
    refetchInterval?: number;
  }
) {
  return useQuery({
    queryKey: [QUERY_KEYS.unifiedBalance],
    queryFn: getUnifiedBalance,
    
    // ✅ Cache for 30 seconds (balance changes frequently)
    staleTime: options?.staleTime ?? 30 * 1000,
    
    // ✅ Refetch on window focus (ensure fresh balance)
    refetchOnWindowFocus: true,
    
    // ✅ Refetch on reconnect
    refetchOnReconnect: true,
    
    // ✅ Optional: Auto-refetch every X seconds
    refetchInterval: options?.refetchInterval ?? false,
    
    // ✅ Allow disabling query
    enabled: options?.enabled ?? true,
    
    // ✅ Retry on failure
    retry: 2
  });
}

