import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import WalletConfig from 'services/wallet/config';
import type { WithdrawReqParams } from 'types/services/wallet';


async function withdraw(data: WithdrawReqParams) {
  const res = await client.post(WalletConfig.withdraw, data);

  return res.data;
}

function useWithdraw() {
  return useMutation({
    mutationFn: withdraw,
  });
}

export default useWithdraw;
