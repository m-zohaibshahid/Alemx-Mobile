/**
 * P2P Transfer API - Prepare a P2P transfer between two users (NCW)
 *
 * POST /wallet/ncw/p2p
 *
 * Request body: { receiverUserId, amount, asset }
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { WalletConfig } from './config';
import { showErrorToast } from 'lib/utils/toast';

export interface P2pTransferRequest {
  receiverUserId: string;
  amount: string;
  asset: string;
}

export interface P2pTransferResponse {
  success?: boolean;
  [key: string]: unknown;
}

export async function p2pTransferApi(
  data: P2pTransferRequest
): Promise<P2pTransferResponse> {
  const response = await client.post(WalletConfig.p2p, data);
  return response.data as P2pTransferResponse;
}

/**
 * Mutation hook for P2P transfer. Invalidates wallet balances on success.
 */
export function useP2pTransfer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: P2pTransferRequest) => p2pTransferApi(data),
    onError: (error: any) => {
      const message =
        error?.response?.data?.error;
      console.error(error?.response,'error===');

      showErrorToast(message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.walletBalances] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.crossmintWallets] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.unifiedBalance] });
    },
  });
}
