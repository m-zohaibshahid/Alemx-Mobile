import { useMutation, useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { StoryConfig } from './config';
import { StoryPrivacySettingDate, UpdateStoryPrivacyPayload } from 'types/services/story';

/* -------------------- GET PRIVACY SETTINGS -------------------- */
async function fetchStoryPrivacySettings(storyId: string): Promise<StoryPrivacySettingDate> {
  console.log('Fetching privacy settings for storyId:', storyId);
  const res = await client.get(
    `${StoryConfig.storyPrivacySettings}/${storyId}/privacy-settings`
  );
  return res.data as StoryPrivacySettingDate;
}

export function useStoryPrivacySettings(storyId: string, isSheetOpen: boolean) {
  return useQuery<StoryPrivacySettingDate, Error>({
    queryKey: [QUERY_KEYS.storyPrivacySettings, storyId],
    queryFn: () => fetchStoryPrivacySettings(storyId),
    enabled: !!storyId && isSheetOpen,
    staleTime: 30000, // Consider data fresh for 30 seconds
    gcTime: 60000, // Keep in cache for 1 minute
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnMount: false, // Don't refetch on mount if data exists
  });
}

/* -------------------- PUT / UPDATE PRIVACY SETTINGS -------------------- */

async function updateStoryPrivacySettings(storyId: string, body: UpdateStoryPrivacyPayload) {
  const res = await client.put(
    `${StoryConfig.storyPrivacySettings}/${storyId}/privacy-settings`,
    body
  );
  return res.data;
}

export function useUpdateStoryPrivacySettings(storyId: string) {
  return useMutation({
    mutationFn: (payload: UpdateStoryPrivacyPayload) =>
      updateStoryPrivacySettings(storyId, payload),
  });
}

/* -------------------- REFECTH WRAPPER -------------------- */

export function useRefectchStoryPrivacy(storyId: string,isSheetOpen: boolean) {
  const query = useStoryPrivacySettings(storyId,isSheetOpen);

  const refetchStoryPrivacySettings = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.log('error in refetchStoryPrivacySettings', error);
    }
  };

  return {
    ...query,
    refetchStoryPrivacySettings,
  };
}
