import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { AdvConfig } from './config';

import type { CampaingStatisticData } from 'types/services/adv';

async function getCampaingStatistics(advId: number) {
  const res = await client.get(`${AdvConfig.getCampaignStatistics}${advId}`);

  if (res.data.success === false) {
    return {
      success: false,
      data: null
    };
  }

  return res.data as {
    data: CampaingStatisticData;
    success: boolean;
  };
}

function useCampaingStatistics(advId: number) {
  return useQuery({
    queryKey: [QUERY_KEYS.getCampaignStatistics],
    queryFn: () => getCampaingStatistics(advId)
  });
}

export default useCampaingStatistics;
