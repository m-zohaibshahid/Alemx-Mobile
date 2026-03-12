import { useQuery } from '@tanstack/react-query';

import { fetchKycStatus, KycStatusResponse } from '@app/wallet/utils/kycStatus';
import { QUERY_KEYS } from 'lib/constants/query-keys';

export function useKycStatus() {
  return useQuery<KycStatusResponse | null>({
    queryKey: [QUERY_KEYS.kycStatus],
    queryFn: fetchKycStatus,
    staleTime: 60 * 1000, // 1 minute
    refetchOnWindowFocus: true,
    refetchOnReconnect: true
  });
}


