import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import WalletConfig from 'services/wallet/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { CheckAirdropResponse } from 'types/services/wallet';


async function checkAirdrop() {
  const res = await client.get(WalletConfig.checkAirdrop);

  return res.data as CheckAirdropResponse;
}

function useCheckAirdrop() {
  return useQuery({
    queryKey: [QUERY_KEYS.checkAirdrop],
    queryFn: checkAirdrop,
  });
}

export default useCheckAirdrop;
