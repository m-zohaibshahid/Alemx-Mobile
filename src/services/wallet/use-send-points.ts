import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import WalletConfig from 'services/wallet/config';
import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';


async function sendPoints() {
  await client.post(WalletConfig.points, {
    asset_symbol: ALEMX_POINT_SYMBOL,
  });
}

function useSendPoints() {
  return useMutation({
    mutationFn: sendPoints,
  });
}

export default useSendPoints;
