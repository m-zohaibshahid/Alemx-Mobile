import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  updatePrivacySettings, 
  getPrivacySettings, 
  PrivacySettingsData, 
  mapUIToAPIValue, 
  mapAPIToUIValue,
  updateProfileVisibility,
  updateProfilePrivacySettings,
  updatePostsDefaultPrivacy,
  updateStoriesDefaultPrivacy,
  updateReelsDefaultPrivacy,
  updateEarningsPrivacy,
  updateDonationsPrivacy,
  updateMessagesPrivacy
} from './update-privacy-settings';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { addUserToSelectedFriendList, removeUserFromSelectedFriendList } from 'services/user/selected-friend-list-user';

export const PRIVACY_SETTINGS_QUERY_KEY = ['privacySettings'];

/**
 * Hook to fetch privacy settings
 */
export const usePrivacySettings = () => {
  return useQuery({
    queryKey: PRIVACY_SETTINGS_QUERY_KEY,
    queryFn: getPrivacySettings,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};

/**
 * Hook to update privacy settings with optimistic updates
 */
export const useUpdatePrivacySettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePrivacySettings,
    onMutate: async (newSettings) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });

      // Snapshot the previous value
      const previousSettings = queryClient.getQueryData(PRIVACY_SETTINGS_QUERY_KEY);

      // Optimistically update to the new value
      queryClient.setQueryData(PRIVACY_SETTINGS_QUERY_KEY, (old: any) => ({
        ...old,
        data: {
          ...old?.data,
          ...newSettings,
        },
      }));

      // Return a context object with the snapshotted value
      return { previousSettings };
    },
    onError: (err, newSettings, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousSettings) {
        queryClient.setQueryData(PRIVACY_SETTINGS_QUERY_KEY, context.previousSettings);
      }
      
      const errorMessage = (err as any)?.response?.data?.message || 'Failed to update privacy settings';
      showErrorToast(errorMessage);
    },
    onSuccess: (data) => {
      showSuccessToast('Privacy settings updated successfully');
      // Invalidate and refetch to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
    },
  });
};

/**
 * Hook to update a single privacy setting
 */
export const useUpdateSinglePrivacySetting = () => {
  const updateMutation = useUpdatePrivacySettings();

  const updateSetting = (settingKey: keyof PrivacySettingsData, value: any) => {
    return updateMutation.mutate({ [settingKey]: value });
  };

  return {
    updateSetting,
    isLoading: updateMutation.isPending,
    error: updateMutation.error,
  };
};

/**
 * Hook to update profile visibility (master switch)
 */
export const useUpdateProfileVisibility = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateProfileVisibility,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
      showSuccessToast('Profile visibility updated successfully');
    },
    onError: (error: any) => {
      console.error('Failed to update profile visibility:', error);
      showErrorToast((error as any)?.response?.data?.message || 'Failed to update profile visibility');
    }
  });
};

/**
 * Hook to update profile privacy settings (individual settings)
 */
export const useUpdateProfilePrivacy = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateProfilePrivacySettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
      showSuccessToast('Profile privacy updated successfully');
    },
    onError: (error: any) => {
      console.error('Failed to update profile privacy:', error);
      showErrorToast((error as any)?.response?.data?.message || 'Failed to update profile privacy');
    }
  });
};

/**
 * Hook to update posts default privacy
 */
export const useUpdatePostsDefaultPrivacy = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updatePostsDefaultPrivacy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
      showSuccessToast('Posts privacy updated successfully');
    },
    onError: (error: any) => {
      console.error('Failed to update posts privacy:', error);
      showErrorToast((error as any)?.response?.data?.message || 'Failed to update posts privacy');
    }
  });
};

/**
 * Hook to update stories default privacy
 */
export const useUpdateStoriesDefaultPrivacy = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateStoriesDefaultPrivacy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
      showSuccessToast('Stories privacy updated successfully');
    },
    onError: (error: any) => {
      console.error('Failed to update stories privacy:', error);
      showErrorToast((error as any)?.response?.data?.message || 'Failed to update stories privacy');
    }
  });
};

/**
 * Hook to update reels default privacy
 */
export const useUpdateReelsDefaultPrivacy = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateReelsDefaultPrivacy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
      showSuccessToast('Reels privacy updated successfully');
    },
    onError: (error: any) => {
      console.error('Failed to update reels privacy:', error);
      showErrorToast((error as any)?.response?.data?.message || 'Failed to update reels privacy');
    }
  });
};

/**
 * Hook to update earnings privacy
 */
export const useUpdateEarningsPrivacy = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateEarningsPrivacy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
      showSuccessToast('Earnings privacy updated successfully');
    },
    onError: (error: any) => {
      console.error('Failed to update earnings privacy:', error);
      showErrorToast((error as any)?.response?.data?.message || 'Failed to update earnings privacy');
    }
  });
};

/**
 * Hook to update donations privacy
 */
export const useUpdateDonationsPrivacy = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateDonationsPrivacy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
      showSuccessToast('Donations privacy updated successfully');
    },
    onError: (error: any) => {
      console.error('Failed to update donations privacy:', error);
      showErrorToast((error as any)?.response?.data?.message || 'Failed to update donations privacy');
    }
  });
};

/**
 * Hook to update messages privacy
 */
export const useUpdateMessagesPrivacy = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateMessagesPrivacy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
      showSuccessToast('Messages privacy updated successfully');
    },
    onError: (error: any) => {
      console.error('Failed to update messages privacy:', error);
      showErrorToast((error as any)?.response?.data?.message || 'Failed to update messages privacy');
    }
  });
};

export const useAddUserToSelectedFriendList = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: addUserToSelectedFriendList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
      showSuccessToast('User added to selected friend list successfully');
    },
    onError: (error: any) => {
      console.error('Failed to add user to selected friend list:', error);
      showErrorToast((error as any)?.response?.data?.message || 'Failed to add user to selected friend list');
    }
  });
};

export const useRemoveUserFromSelectedFriendList = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: removeUserFromSelectedFriendList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
      showSuccessToast('User removed from selected friend list successfully');
    },
    onError: (error: any) => {
      console.error('Failed to remove user from selected friend list:', error);
      showErrorToast((error as any)?.response?.data?.message || 'Failed to remove user from selected friend list');
    }
  });
};

// Export mapping functions for use in components
export { mapUIToAPIValue, mapAPIToUIValue };
