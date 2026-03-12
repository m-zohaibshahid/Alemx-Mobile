import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@app/lib/constants/query-keys';
import { blockUserCardApi, unblockUserCardApi } from 'wallet/WalletApi';

export const useBlockUnblockCard = () => {
  const queryClient = useQueryClient();

  const blockCard = useMutation({
    mutationFn: (cardId: string) =>
      blockUserCardApi(cardId, 'BLOCKEDBYCARDHOLDER'),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.strigaCards] });
    }
  });

  const unblockCard = useMutation({
    mutationFn: (cardId: string) => unblockUserCardApi(cardId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.strigaCards] });
    }
  });

  return {
    blockCard,
    unblockCard
  };
};