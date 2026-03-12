import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import WalletConfig from 'services/wallet/config';


async function sendAirdrop() {
  await client.post(WalletConfig.airdrop);
}

function useSendAirdrop() {
  return useMutation({
    mutationFn: sendAirdrop,
  });
}

export default useSendAirdrop;
