import { useMutation, useQueryClient } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { getProfile } from 'services/user';
import useUser from 'store/user';

async function follow(userId: string) {
  console.log('📌 API Request: Follow User:', userId);
  const res = await client.post(`${UserConfig.follow}/${userId}`);
console.log('📌 API Response: Follow User:', res.data);
  return res.data;
}

function useFollow() {
  const queryClient = useQueryClient();
  const setUser = useUser(state => state.setUser);

  return useMutation({
    mutationFn: follow,
    onSuccess: async () => {
      console.log('🔄 Invalidating feed stories after follow');
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedStories] });
      queryClient.refetchQueries({ queryKey: [QUERY_KEYS.feedStories], type: 'all' });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.whoLikesPost] });
      queryClient.refetchQueries({ queryKey: [QUERY_KEYS.whoLikesPost], type: 'all' });
      // Refresh my profile so followers / followings counts stay in sync
      try {
        const res = await getProfile();
        if (res?.success && res?.data) {
          setUser(res.data);
        }
      } catch (error) {
        console.error('❌ Failed to refresh profile after follow:', error);
      }
    }
  });
}

export default useFollow;
