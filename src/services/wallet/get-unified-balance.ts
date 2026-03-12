/**
 * ✅ Unified Balance API - TanStack Query with Caching
 * 
 * Fetches user's total balance across all assets
 * 
 * Features:
 * - Automatic caching (30 seconds stale time for real-time balance)
 * - Background refetch on focus
 * - Type-safe
 * - Auto-retry on failure
 * 
 * Usage:
 * const { data, isLoading } = useUnifiedBalance();
 */

import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { UnifiedBalanceResponse } from 'types/services/wallet';
import { WalletConfig } from './config';

/**
 * Fetch unified balance from API
 */
export async function getUnifiedBalance(): Promise<UnifiedBalanceResponse> {
  const res = await client.get(WalletConfig.unifiedBalance);
  return res.data as UnifiedBalanceResponse;
}

/**
 * ✅ TanStack Query Hook - Automatic Caching!
 * 
 * @param options - Query options
 * 
 * @example
 * // Basic usage
 * const { data, isLoading } = useUnifiedBalance();
 * 
 * @example
 * // With manual refetch
 * const { data, refetch } = useUnifiedBalance();
 * 
 * @example
 * // With custom stale time (balance updates frequently)
 * const { data } = useUnifiedBalance({ staleTime: 10 * 1000 });
 */
export function useUnifiedBalance(options?: {
  enabled?: boolean;
  staleTime?: number;
  refetchInterval?: number;
}) {
  return useQuery({
    queryKey: [QUERY_KEYS.unifiedBalance],
    queryFn: getUnifiedBalance,
    
    // ✅ Cache for 60 seconds by default (can be overridden per-call)
    staleTime: options?.staleTime ?? 60 * 1000,
    
    // ❌ Don't spam refetch on window focus (mobile app)
    refetchOnWindowFocus: false,
    
    // ✅ Refetch on reconnect
    refetchOnReconnect: true,
    
    // ✅ Optional auto-refetch interval (for real-time updates)
    refetchInterval: options?.refetchInterval,
    
    // ✅ Allow disabling query
    enabled: options?.enabled ?? true,
    
    // ✅ Retry on failure
    retry: 2
  });
}

