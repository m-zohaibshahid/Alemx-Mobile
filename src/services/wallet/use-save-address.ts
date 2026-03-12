import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import WalletConfig from 'services/wallet/config';
import type { SaveWalletReqBody } from 'types/services/wallet';


async function saveWalletAddress(data: SaveWalletReqBody) {
  await client.post(WalletConfig.walletAddress, data);
}

function useSaveWalletAddress() {
  return useMutation({
    mutationFn: saveWalletAddress,
  });
}

export default useSaveWalletAddress;
