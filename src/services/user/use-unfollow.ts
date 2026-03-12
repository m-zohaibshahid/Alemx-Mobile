import { useMutation, useQueryClient } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { getProfile } from 'services/user';
import useUser from 'store/user';

async function unfollow(userId: string) {
  console.log('userId', userId);

  try {
    const res = await client.post(`${UserConfig.unfollow}/${userId}`);
    console.log('res', res.data);
    return res.data;
  } catch (error) {
    console.log('error', error);
    throw error;
  }
}

function useUnfollow() {
  const queryClient = useQueryClient();
  const setUser = useUser(state => state.setUser);

  return useMutation({
    mutationFn: unfollow,
    onSuccess: async () => {
      // Invalidate feed stories when unfollowing a user
      // This ensures stories from the unfollowed user are removed
      console.log('🔄 Invalidating feed stories after unfollow');
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.feedStories] });
      // Force refetch to remove stories from unfollowed user
      queryClient.refetchQueries({ queryKey: [QUERY_KEYS.feedStories], type: 'all' });

      // Refresh my profile so followers / followings counts stay in sync
      try {
        const res = await getProfile();
        if (res?.success && res?.data) {
          setUser(res.data);
        }
      } catch (error) {
        console.error('❌ Failed to refresh profile after unfollow:', error);
      }
    }
  });
}

export default useUnfollow;
