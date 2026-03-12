import { useMutation } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { WalletConfig } from 'services/wallet/config';
import { WalletTransactionStatusRequest, WalletTransactionStatusResponse } from 'types/services/wallet';

async function fetchWalletTransactionStatus(data: WalletTransactionStatusRequest) {
  if (!data) throw new Error("Request body is required");
  const res = await client.post(WalletConfig.walletTransactionStatus, data);
  return res.data as WalletTransactionStatusResponse;
}

export function useFetchWalletTransactionStatus() {
  return useMutation({
    mutationFn: fetchWalletTransactionStatus,
  });
}
