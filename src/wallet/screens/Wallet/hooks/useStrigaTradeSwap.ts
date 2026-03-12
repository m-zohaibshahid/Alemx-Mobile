import { useMutation } from '@tanstack/react-query';
import { swapCurrencies } from 'wallet/WalletApi';
import { SwapRequest, SwapResponse } from './type';

export function useSwapCurrencies() {
  return useMutation<SwapResponse, Error, SwapRequest>({
    mutationFn: swapCurrencies,
  });
}
