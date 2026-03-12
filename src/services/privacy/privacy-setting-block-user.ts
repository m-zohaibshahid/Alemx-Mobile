import client from 'lib/utils/client'

export interface BlockUserResponse {
  success: boolean
  message: string
  data?: any
}

export interface BlockedUser {
  id: number
  user_id: string
  nickname: string
  username?: string
  profile_photo?: string
  level?: any
}

export interface BlockedUsersResponse {
  success: boolean
  data: BlockedUser[]
}

export interface BlockUsersRequest {
  blocked_user_id: string[]
  privacy_section: string
}

// Map setting IDs to API privacy section values
export const mapSettingIdToPrivacySection = (settingId: string): string => {
  const mapping: Record<string, string> = {
    'profile': 'profile_visibility',
    'onlineStatus': 'online_status_visibility',
    'lastSeen': 'last_seen_visibility',
    'birthdate': 'birthdate_visibility',
    'followers': 'followers_visibility',
    'photos': 'photos_visibility',
    'videos': 'videos_visibility',
    'starsVisibility': 'stars_visibility',
    'followersVisibility': 'followers_visibility',
    'balanceVisibility': 'earnings_balance_visibility',
    'lastMonthProfit': 'earnings_last_month_visibility',
    'totalEarnings': 'earnings_total_visibility',
    'donations': 'donation_access',
    'paidMessages': 'paid_messages_visibility',
    'freeMessages': 'free_messages_visibility',
    'generalMessages': 'general_messages_visibility',
    'freeAudioCalls': 'free_audio_calls_visibility',
    'paidAudioCalls': 'paid_audio_calls_visibility',
    'freeVideoCalls': 'free_video_calls_visibility',
    'paidVideoCalls': 'paid_video_calls_visibility',
    'postsView': 'posts_view_privacy_default',
    'postsComments': 'posts_comment_privacy_default',
    'postsRepost': 'posts_repost_privacy_default',
    'postsShare': 'posts_share_privacy_default',
    'storiesView': 'stories_view_privacy_default',
    'storiesReply': 'stories_reply_privacy_default',
    'storiesRepost': 'stories_repost_privacy_default',
    'storiesShare': 'stories_share_privacy_default',
    'reelsView': 'reels_view_privacy_default',
    'reelsComments': 'reels_comment_privacy_default',
    'reelsRepost': 'reels_repost_privacy_default',
    'reelsShare': 'reels_share_privacy_default'
  };
  
  return mapping[settingId] || 'profile';
};

// Block multiple users for privacy settings
export const blockUsers = async (userIds: string[], privacySection: string): Promise<BlockUserResponse> => {
  try {
    // Map the setting ID to the correct API privacy section value
    const apiPrivacySection = mapSettingIdToPrivacySection(privacySection);
    
    // Prepare request body according to API specification
    const requestBody = {
      blocked_user_id: userIds,
      privacy_section: apiPrivacySection
    };
    const response = await client.post('/settings/privacy/blocked-users', requestBody)
    return response.data
  } catch (error: any) {
    console.error('Error blocking users:', error)
    throw new Error(error.response?.data?.message || 'Failed to block users')
  }
}




// Unblock a user for privacy settings
export const unblockUser = async (blockedUserId: string, privacySection: string): Promise<BlockUserResponse> => {
  try {
    // Map the setting ID to the correct API privacy section value
    const apiPrivacySection = mapSettingIdToPrivacySection(privacySection);
    
    // Use request body for DELETE request as per API documentation
    const requestBody = {
      blocked_user_id: [blockedUserId], // API expects an array
      privacy_section: apiPrivacySection
    };
    
    const response = await client.delete('/settings/privacy/blocked-users', { data: requestBody })
    return response.data
  } catch (error: any) {
    console.error('Error unblocking user:', error)
    throw new Error(error.response?.data?.message || 'Failed to unblock user')
  }
}
