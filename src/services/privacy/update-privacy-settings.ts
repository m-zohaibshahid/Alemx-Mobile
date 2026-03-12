import client from 'lib/utils/client';

// API Response Types
export type PrivacyVisibility = 'EVERYONE' | 'FOLLOWERS' | 'NOBODY' | 'SELECTED_FRIENDS'| 'CLOSE_FRIENDS';

export interface BlockedUsers {
  earnings_balance: string[]
  earnings_last_month: string[]
  earnings_total: string[]
  donations: string[]
  messages: string[]
  free_audio_calls: string[]
  paid_audio_calls: string[]
  free_video_calls: string[]
  paid_video_calls: string[]
  profile_online_status: string[]
  profile_last_seen: string[]
  profile_birthdate: string[]
  profile_followers: string[]
  profile_photos: string[]
  profile_videos: string[]
  posts_view: string[]
  posts_comment: string[]
  posts_repost: string[]
  posts_share: string[]
  stories_view: string[]
  stories_reply: string[]
  stories_repost: string[]
  reels_view: string[]
  reels_comment: string[]
  reels_repost: string[]
  reels_share: string[]
}

export interface PrivacySettingsData {
  id: number
  user_id: number
  profile_visibility: PrivacyVisibility
  earnings_balance_visibility: PrivacyVisibility
  earnings_last_month_visibility: PrivacyVisibility
  earnings_total_visibility: PrivacyVisibility
  donation_access: PrivacyVisibility
  general_messages_visibility: PrivacyVisibility
  paid_messages_visibility: PrivacyVisibility
  free_messages_visibility: PrivacyVisibility
  free_audio_calls_visibility: PrivacyVisibility
  paid_audio_calls_visibility: PrivacyVisibility
  free_video_calls_visibility: PrivacyVisibility
  paid_video_calls_visibility: PrivacyVisibility
  online_status_visibility: PrivacyVisibility
  last_seen_visibility: PrivacyVisibility
  birthdate_visibility: PrivacyVisibility
  followers_visibility: PrivacyVisibility
  photos_visibility: PrivacyVisibility
  videos_visibility: PrivacyVisibility
  stars_visibility: PrivacyVisibility
  stories_view_privacy_default: PrivacyVisibility
  stories_reply_privacy_default: PrivacyVisibility
  stories_repost_privacy_default: PrivacyVisibility
  stories_share_privacy_default: PrivacyVisibility
  posts_view_privacy_default: PrivacyVisibility
  posts_comment_privacy_default: PrivacyVisibility
  posts_repost_privacy_default: PrivacyVisibility
  posts_share_privacy_default: PrivacyVisibility
  reels_view_privacy_default: PrivacyVisibility
  reels_comment_privacy_default: PrivacyVisibility
  reels_repost_privacy_default: PrivacyVisibility
  reels_share_privacy_default: PrivacyVisibility
  created_at: string
  updated_at: string
  selected_friends: string[]
  blocked_users: BlockedUsers
  auto_save_stories_default: boolean
}
export interface PrivacySettingsResponse {
  success: boolean
  data: PrivacySettingsData
}

/**
 * Get current privacy settings from /settings/privacy endpoint
 * @returns Promise with current privacy settings
 */
export const getPrivacySettings = async (): Promise<PrivacySettingsResponse> => {
  try {
    const response = await client.get('/settings/privacy');
    return response.data as PrivacySettingsResponse;
  } catch (error) {
    console.error('Error fetching privacy settings:', error);
    throw error;
  }
};

/**
 * Update privacy settings using /settings/privacy endpoint
 * @param settings - The privacy settings to update
 * @returns Promise with the updated settings
 */
export const updatePrivacySettings = async (
  settings: Partial<PrivacySettingsData>
): Promise<PrivacySettingsResponse> => {
  try {
    const response = await client.patch('/settings/privacy', settings);
    return response.data as PrivacySettingsResponse;
  } catch (error) {
    console.error('Error updating privacy settings:', error);
    throw error;
  }
};

/**
 * Update profile visibility (master switch)
 * @param visibility - Profile visibility setting
 * @returns Promise with success response
 */
export const updateProfileVisibility = async (visibility: PrivacyVisibility): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await client.put('/settings/privacy/profile', { 'profile_visibility': visibility });
    return response.data;
  } catch (error) {
    console.error('Error updating profile visibility:', error);
    throw error;
  }
};

/**
 * Update profile privacy settings (individual settings)
 * @param settings - Profile privacy settings
 * @returns Promise with success response
 */
export const updateProfilePrivacySettings = async (settings: {
  online_status_visibility?: PrivacyVisibility;
  last_seen_visibility?: PrivacyVisibility;
  birthdate_visibility?: PrivacyVisibility;
  followers_visibility?: PrivacyVisibility;
  photos_visibility?: PrivacyVisibility;
  videos_visibility?: PrivacyVisibility;
  stars_visibility?: PrivacyVisibility;
}): Promise<{ success: boolean; message?: string }> => {
  try {
    
    const response = await client.put('/settings/privacy/profile/settings', settings);
    return response.data;
  } catch (error) {
    console.error('Error updating profile privacy settings:', error);
    throw error;
  }
};

/**
 * Update posts default privacy settings
 * @param settings - Posts default privacy settings
 * @returns Promise with success response
 */
export const updatePostsDefaultPrivacy = async (settings: {
  posts_view_privacy_default?: PrivacyVisibility;
  posts_comment_privacy_default?: PrivacyVisibility;
  posts_repost_privacy_default?: PrivacyVisibility;
  posts_share_privacy_default?: PrivacyVisibility;
}): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await client.put('/settings/privacy/posts/defaults', settings);
    return response.data;
  } catch (error) {
    console.error('Error updating posts default privacy:', error);
    throw error;
  }
};

/**
 * Update stories default privacy settings
 * @param settings - Stories default privacy settings
 * @returns Promise with success response
 */
export const updateStoriesDefaultPrivacy = async (settings: {
  stories_view_privacy_default?: PrivacyVisibility;
  stories_reply_privacy_default?: PrivacyVisibility;
  stories_repost_privacy_default?: PrivacyVisibility;
  stories_share_privacy_default?: PrivacyVisibility;
  auto_save_stories_default?: boolean;
}): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await client.put('/settings/privacy/stories/defaults', settings);
    return response.data;
  } catch (error) {
    console.error('Error updating stories default privacy:', error);
    throw error;
  }
};

/**
 * Update reels default privacy settings
 * @param settings - Reels default privacy settings
 * @returns Promise with success response
 */
export const updateReelsDefaultPrivacy = async (settings: {
  reels_view_privacy_default?: PrivacyVisibility;
  reels_comment_privacy_default?: PrivacyVisibility;
  reels_repost_privacy_default?: PrivacyVisibility;
  reels_share_privacy_default?: PrivacyVisibility;
}): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await client.put('/settings/privacy/reels/defaults', settings);
    return response.data;
  } catch (error) {
    console.error('Error updating reels default privacy:', error);
    throw error;
  }
};

/**
 * Update earnings privacy settings
 * @param settings - Earnings privacy settings
 * @returns Promise with success response
 */
export const updateEarningsPrivacy = async (settings: {
  earnings_balance_visibility?: PrivacyVisibility;
  earnings_last_month_visibility?: PrivacyVisibility;
  earnings_total_visibility?: PrivacyVisibility;
}): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await client.put('/settings/privacy/earnings', settings);
    return response.data;
  } catch (error) {
    console.error('Error updating earnings privacy:', error);
    throw error;
  }
};

/**
 * Update donations privacy settings
 * @param settings - Donations privacy settings
 * @returns Promise with success response
 */
export const updateDonationsPrivacy = async (settings: {
  donation_access?: PrivacyVisibility;
}): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await client.put('/settings/privacy/donations', settings);
    return response.data;
  } catch (error) {
    console.error('Error updating donations privacy:', error);
    throw error;
  }
};

/**
 * Update messages privacy settings
 * @param settings - Messages privacy settings
 * @returns Promise with success response
 */
export const updateMessagesPrivacy = async (settings: {
  general_messages_visibility?: PrivacyVisibility;
  paid_messages_visibility?: PrivacyVisibility;
  free_messages_visibility?: PrivacyVisibility;
  free_audio_calls_visibility?: PrivacyVisibility;
  paid_audio_calls_visibility?: PrivacyVisibility;
  free_video_calls_visibility?: PrivacyVisibility;
  paid_video_calls_visibility?: PrivacyVisibility;
}): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await client.put('/settings/privacy/messages', settings);
    return response.data;
  } catch (error) {
    console.error('Error updating messages privacy:', error);
    throw error;
  }
};

/**
 * Utility function to map UI values to API values
 */
export const mapUIToAPIValue = (uiValue: string): PrivacyVisibility => {
  const mapping: Record<string, PrivacyVisibility> = {
    'Everyone': 'EVERYONE',
    'Only followers': 'FOLLOWERS', 
    'Only me': 'NOBODY',
    'Only Selected friends': 'SELECTED_FRIENDS',
    'Nobody': 'NOBODY',
    'Selected friends': 'SELECTED_FRIENDS'
  };
  
  return mapping[uiValue] || 'EVERYONE';
};

/**
 * Utility function to map API values to UI values
 */
export const mapAPIToUIValue = (apiValue: PrivacyVisibility): string => {
  const mapping: Record<PrivacyVisibility, string> = {
    'EVERYONE': 'Everyone',
    'FOLLOWERS': 'Only followers',
    'NOBODY': 'Nobody', 
    'SELECTED_FRIENDS': 'Only Selected friends',
    "CLOSE_FRIENDS":'close friends'
  };
  
  return mapping[apiValue] || 'Everyone';
};
