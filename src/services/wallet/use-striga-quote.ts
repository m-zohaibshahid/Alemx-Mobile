import { useQuery } from '@tanstack/react-query';
import { getStrigaQuoteApi } from 'wallet/WalletApi';

export interface UseStrigaQuoteParams {
  from: string;
  to: string;
  amount: number | string;
  rate_side?: 'price' | 'buy' | 'sell' | string;
  enabled?: boolean;
}

/**
 * Hook to fetch read-only Striga conversion quote (no swap).
 */
export function useStrigaQuote({
  from,
  to,
  amount,
  rate_side = 'price',
  enabled = true
}: UseStrigaQuoteParams) {
  return useQuery({
    queryKey: ['striga-quote', { from, to, amount, rate_side }],
    queryFn: async () => {
      try {
        return await getStrigaQuoteApi({
          from,
          to,
          amount,
          rate_side
        });
      } catch (error: any) {
        // Handle UnsupportedTicker and other errors gracefully
        console.warn('⚠️ ~ useStrigaQuote ~ error:', error?.response?.data?.error || error?.message);
        return null; // Return null on error to allow fallback
      }
    },
    enabled: enabled && !!from && !!to && Number(amount) > 0,
    staleTime: 10 * 1000,
    retry: false // Don't retry on error
  });
}
