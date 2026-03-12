/**
 * ✅ Settle Payment Mutation - TanStack Query with Cache Invalidation
 * 
 * Sends payment to another user and automatically updates balance
 * 
 * Features:
 * - Automatic balance cache invalidation
 * - Success/error toasts
 * - Type-safe
 * - Optimistic updates built-in
 * 
 * Usage:
 * const transferMutation = useMakeTransfer();
 * transferMutation.mutate({ asset_id: 1043, receiver_user_id: '...', amount: 50 });
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

export interface SettlePaymentRequest {
  asset_id: number;
  receiver_user_id: string;
  amount: number;
}

export interface SettlePaymentResponse {
  success: boolean;
  message?: string;
  data?: {
    transactionId?: string;
    status?: string;
    // Add more fields as needed
  };
}

/**
 * Settle payment API call
 */
export async function settlePayment(data: SettlePaymentRequest): Promise<SettlePaymentResponse> {
  const res = await client.post('/messenger/payment/settle-payment', data);
  return res.data as SettlePaymentResponse;
}

/**
 * ✅ TanStack Query Mutation - Optimistic Balance Update!
 * 
 * Sends money and updates balance INSTANTLY with automatic rollback on error
 * 
 * Features:
 * - Optimistic UI update (balance deducts instantly)
 * - Automatic rollback on error
 * - Success/error toasts
 * - Cache invalidation for fresh data
 * 
 * @example
 * const transferMutation = useMakeTransfer();
 * 
 * transferMutation.mutate({
 *   assetId: 3,
 *   amount: '50',
 *   feeLevel: 'LOW',
 *   receiverUserId: 'user123'
 * }, {
 *   onSuccess: () => {
 *     navigation.navigate('TransactionSuccess');
 *   }
 * });
 */
export function useMakeTransfer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SettlePaymentRequest) => settlePayment(data),
    
    // ✅ OPTIMISTIC UPDATE: Deduct balance INSTANTLY!
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: [QUERY_KEYS.unifiedBalance] });
      const previousBalance = queryClient.getQueryData([QUERY_KEYS.unifiedBalance]);

      // Update sender's balance optimistically
      queryClient.setQueryData([QUERY_KEYS.unifiedBalance], (old: any) => {
        if (!old?.balancesByAsset) return old;

        const updatedBalances = { ...old };
        const amount = variables.amount;

        // Find and update the asset balance
        Object.keys(updatedBalances.balancesByAsset).forEach(key => {
          const asset = updatedBalances.balancesByAsset[key];
          if (asset.assetId === variables.asset_id) {
            const currentBalance = parseFloat(asset.balance);
            const newBalance = currentBalance - amount;
            
            updatedBalances.balancesByAsset[key] = {
              ...asset,
              balance: newBalance.toString(),
              balanceUsd: (newBalance * (parseFloat(asset.balanceUsd) / currentBalance || 0)).toString()
            };
            
            // Update total balance USD
            const oldUsdValue = parseFloat(asset.balanceUsd);
            const newUsdValue = parseFloat(updatedBalances.balancesByAsset[key].balanceUsd);
            updatedBalances.totalBalanceUsd = (old.totalBalanceUsd || 0) - (oldUsdValue - newUsdValue);
          }
        });

        return updatedBalances;
      });

      return { previousBalance };
    },

    onError: (error: any, variables, context) => {
      // ✅ AUTOMATIC ROLLBACK on error
      if (context?.previousBalance) {
        queryClient.setQueryData([QUERY_KEYS.unifiedBalance], context.previousBalance);
      }
      
      const errorMessage = error?.response?.data?.message || 'Transfer failed. Please try again.';
      showErrorToast(errorMessage);
      console.error('Transfer error:', error);
    },

    onSuccess: (response, variables) => {
      // showSuccessToast(`Successfully sent ${variables.amount}!`);
    },

    onSettled: () => {
      // ✅ Refetch sender's exact balance from server
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.unifiedBalance] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.walletBalance] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.transactions] });
      

    }
  });
}

