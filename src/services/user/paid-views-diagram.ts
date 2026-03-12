import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { UserConfig } from 'services/user/config';

type FilterType = 'TODAY' | 'LAST_WEEK' | 'LAST_MONTH' | 'LAST_YEAR';

export interface FilterPaidViewsDiagramsData {
  [key: string]: number;
}

export interface PaidViewsDiagramsDate {
  filter_type: FilterType;
  data: FilterPaidViewsDiagramsData;
}

async function getPaidViewsDiagrams(value: string) {
  const res = await client.get(`${UserConfig.paidViewsDiagrams}${value}`);

  if (res.data.success === false) {
    return null;
  }

  return res.data as PaidViewsDiagramsDate;
}

function usePaidViewsDiagrams(value: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.paidViewsDiagrams],
    queryFn: () => getPaidViewsDiagrams(value)
  });
}

export default usePaidViewsDiagrams;
