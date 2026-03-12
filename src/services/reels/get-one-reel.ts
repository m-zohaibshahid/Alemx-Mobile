import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { ReelsConfig } from './config';
import { OneReelData } from 'types/services/reels';

import { transformReelData } from './transformer';

async function getViewReel(reelId: string) {
  const res = await client.get(`${ReelsConfig.getOneReel}${reelId}`);

  console.log('getViewReel res: ' + JSON.stringify(res.data, null, 2));

  if (res.data.success === false) {
    return undefined;
  }

  let rawData = res.data.reel || res.data.data;
  if (!rawData && res.data && res.data.reel_images) {
    rawData = res.data;
  }
  if (rawData && rawData.reel && !Array.isArray(rawData)) {
    rawData = rawData.reel;
  }

  if (!rawData) return undefined;

  return {
    success: true,
    data: transformReelData(rawData)
  } as OneReelData;
}

function useGetViewReel(reelId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.customLink],
    queryFn: () => getViewReel(reelId)
  });
}

export async function getOneReel(reelId: string) {
  const res = await client.get(`${ReelsConfig.getOneReel}${reelId}`);
  
  // Robust data extraction: check for .reel or .data wrapper
  let rawData = res.data.reel || res.data.data;
  
  // If the response is the reel itself (no wrapper)
  if (!rawData && res.data && res.data.reel_images) {
    rawData = res.data;
  }
  
  // If we found a wrapper but it's another object with 'reel' (double wrap)
  if (rawData && rawData.reel && !Array.isArray(rawData)) {
    rawData = rawData.reel;
  }

  if ((res.data.success === false && !rawData) || !rawData) {
    return {
      success: false,
      data: null as any
    };
  }

  return {
    success: true,
    data: transformReelData(rawData)
  };
}

export default useGetViewReel;
