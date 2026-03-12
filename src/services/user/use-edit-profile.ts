import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getUserProfile, editUserProfile, type EditProfileRequest } from './edit-profile';
import { QUERY_KEYS } from 'lib/constants/query-keys';

// Hook to get user profile data
export const useGetUserProfile = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.EditProfile],
    queryFn: getUserProfile,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};

// Hook to edit user profile
export const useEditUserProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: EditProfileRequest) => editUserProfile(data),
    onSuccess: (data) => {
      // Invalidate and refetch user profile data
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EditProfile] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.profileById] });
    },
    onError: (error) => {
      console.error('Failed to edit user profile:', error);
    }
  });
};
