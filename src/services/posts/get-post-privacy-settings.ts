import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PostPrivacySettingsData } from 'types/services/posts';
import { PostConfig } from './config';

async function fetchPostPrivacySettings(postId: number): Promise<PostPrivacySettingsData> {
  const res = await client.get(`${PostConfig.postPrivacySettings}/${postId}/privacy-settings`);
  return res.data as PostPrivacySettingsData;
}

function usePostPrivacySettings(postId: number) {
  return useQuery<PostPrivacySettingsData, Error>({
    queryKey: [QUERY_KEYS.postPrivacySettings, postId],
    queryFn: () => fetchPostPrivacySettings(postId),
    enabled: !!postId, // Only run query if postId is provided
  });
}

function useRefetchPostPrivacySettings(postId: number) {
  const query = usePostPrivacySettings(postId);

  const refetchPostPrivacySettings = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.log('error in refetchPostPrivacySettings', error);
    }
  };

  return {
    ...query,
    refetchPostPrivacySettings
  };
}

export default useRefetchPostPrivacySettings;
