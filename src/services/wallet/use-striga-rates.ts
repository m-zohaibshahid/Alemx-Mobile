import { useQuery } from '@tanstack/react-query';
import { getStrigaRatesApi } from 'wallet/WalletApi';
import { QUERY_KEYS } from 'lib/constants/query-keys';

/**
 * Hook to fetch all Striga exchange rates.
 * Returns all supported ticker pairs (e.g., BTCEUR, ETHEUR, BTCUSDC).
 */
export function useStrigaRates() {
  return useQuery({
    queryKey: [QUERY_KEYS.strigaRates],
    queryFn: getStrigaRatesApi,
    staleTime: 30 * 1000, // Cache for 30 seconds
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    retry: 2
  });
}

