
import { useMutation, useQueryClient } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

export async function deleteStarUser(profile_id: string) {
  try {
    const res = await client.delete(`${UserConfig.deleteStarredUsers}${profile_id}`);
    return res.data;
  } catch (error: any) {
    throw error?.response?.data || error;
  }
}

export function useDeleteStarUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (profile_id: string) => deleteStarUser(profile_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.getStarredUsers] });
      showSuccessToast('Star removed successfully');
    },
    onError: (error: any) => {
      showErrorToast(error?.message || 'Failed to remove star');
    },
  });
}
