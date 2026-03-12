import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@app/lib/constants/query-keys';
import { createVirtualCardApi } from 'wallet/WalletApi';

export const useCreateVirtualCard = () => {
  const queryClient = useQueryClient();

  const createCard = useMutation({
    mutationFn: createVirtualCardApi,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.strigaCards] });
    }
  });

  return createCard;
};