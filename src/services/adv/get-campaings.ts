import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { AdvConfig } from './config';

export interface CampaingData {
  id: number;
  post_id: number;
  campaign_name: string;
  unique_users: number;
  target_action: 'REACH' | 'ENGAGEMENT' | 'GO TO PROFILE';
  times_to_repeat: 'ONCE' | 'TWICE A WEEK' | 'THREE TIMES A WEEK';
  gender: 'ALL' | 'MALE' | 'FEMALE';
  place_to_publish: 'FEED' | 'POST' | 'STORY';
  interests:
    | {
        interests: string[];
      }
    | {};
  user_location: string;
  min_age: number;
  max_age: number;
  created_at: Date;
  updated_at: Date;
  status: 'DRAFT' | 'ACTIVE' | 'STOPPED' | 'ARCHIVED';
  changed_status: 'NOT_CHANGED';
}

async function getCampaings() {
  const res = await client.get(AdvConfig.getCampaigns);

  if (res.data.success === false) {
    return undefined;
  }

  return res.data as {
    data: CampaingData[];
    success: boolean;
  };
}

function useCampaings() {
  return useQuery({
    queryKey: [QUERY_KEYS.customLink],
    queryFn: getCampaings
  });
}

export default useCampaings;
