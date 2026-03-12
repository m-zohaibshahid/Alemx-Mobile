import { useQuery } from '@tanstack/react-query';
import { getExchangeRates } from 'wallet/WalletApi';

export function useExchangeRates(data: any = {}) {
  return useQuery({
    queryKey: ['exchangeRates', data],
    queryFn: () => getExchangeRates(data),
    refetchInterval: 10 * 1000,
    refetchIntervalInBackground: false,
    staleTime: 5 * 1000,
    refetchOnWindowFocus: false,
  });
}
