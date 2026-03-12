import { useQuery, useQueryClient } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { StoryConfig } from './config';

export interface StoryItemData {
  profile: {
    id: number;
    user_id: string;
    username: string;
    nickname: string;
    profile_photo: string | null;
  };
  id: number;
  story_id: string;
  story_images: {
    story_id: number;
    image_id: number;
    images: {
      id: number;
      is_paid: boolean;
      filters: string;
      image_url: string;
    };
  }[];
  shared_reel?: {
    id?: number;
    reel_id?: string;
    caption?: string;
    content_url?: string;
    cover_url?: string;
  };
}
// Root API response
export interface StoriesApiResponse {
  success: boolean;
  data: StoryUserGroup[];
  pagination: Pagination;
}

// Pagination info
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_more: boolean;
}

// User group containing profile and stories
export interface StoryUserGroup {
  profile: StoryProfile;
  stories: StoryItem[];
}

// User profile
export interface StoryProfile {
  id: number;
  user_id: string;
  username: string;
  nickname: string;
  profile_photo: string | null;
}

// Single story item
export interface StoryItem {
  id: number;
  story_id: string;
  location: string | null;
  total_likes: number;
  total_comments: number;
  is_liked: boolean;
  allow_comments: boolean;
  story_images: StoryImageItem[];
  story_music: StoryMusic[];
  shared_reel: any | null;
  shared_post: any | null;
  created: string;
  is_repost: boolean;
  original_story_id: number | null;
  repost_caption: string | null;
  repost_text_x: number | null;
  repost_text_y: number | null;
  original_author: string | null;
  privacy_settings: PrivacySettings;
}

// Story image item
export interface StoryImageItem {
  story_id: number;
  image_id: number;
  images: StoryImageDetails;
}

// Story image details
export interface StoryImageDetails {
  id: number;
  is_paid: boolean;
  filters: string;
  image_url: string;
  image_texts: any[];
}

// Story music
export interface StoryMusic {
  id: number;
  music_url: string;
  created: string;
  status: string;
}

// Privacy settings
export interface PrivacySettings {
  view_privacy: string;
  reply_privacy: string;
  repost_privacy: string;
}

export interface IConvertedStory {
  id: number | string;
  url: string;
  type: 'image' | 'video';
  duration: number;
  storyId: number | string;
  isSeen: boolean;
  showOverlay?: boolean;
  link?: string;
}

export interface IConvertedUser {
  id: number | string;
  username: string;
  title?: string;
  profile: string | null;
  stories: IConvertedStory[];
}


async function getFeedStories(): Promise<StoryUserGroup[]> {
  try {
    console.log('==========================================');
    console.log('📡 [FEED_STORIES_API] Making API request...');
    console.log('==========================================');
    const res = await client.get(StoryConfig.feedStories);
    
    console.log('==========================================');
    console.log('📥 [FEED_STORIES_API] API Response Received');
    console.log('==========================================');
    console.log('✅ Full API Response:', JSON.stringify(res.data, null, 2));
    console.log('📊 Response Structure:', {
      success: res.data?.success,
      hasData: !!res.data?.data,
      dataType: Array.isArray(res.data?.data) ? 'array' : typeof res.data?.data,
      dataLength: Array.isArray(res.data?.data) ? res.data.data.length : 'N/A',
      hasPagination: !!res.data?.pagination,
      pagination: res.data?.pagination || 'N/A'
    });
    
    if (res.data?.data && Array.isArray(res.data.data)) {
      console.log('📋 [FEED_STORIES_API] Users Breakdown:');
      res.data.data.forEach((userGroup: StoryUserGroup, index: number) => {
        console.log(`  User ${index + 1}:`, {
          userId: userGroup.profile?.user_id || 'N/A',
          username: userGroup.profile?.username || 'Unknown',
          nickname: userGroup.profile?.nickname || 'N/A',
          profilePhoto: userGroup.profile?.profile_photo || 'N/A',
          totalStories: userGroup.stories?.length || 0,
          stories: userGroup.stories?.map((story, sIdx) => ({
            storyIndex: sIdx,
            storyId: story.story_id || story.id,
            totalImages: story.story_images?.length || 0,
            hasMusic: !!story.story_music?.length,
            hasSharedReel: !!story.shared_reel,
            hasSharedPost: !!story.shared_post,
            isLiked: story.is_liked,
            totalLikes: story.total_likes,
            totalComments: story.total_comments
          })) || []
        });
      });
    }
    
    console.log('==========================================');
    
    if (res.data.success === false || !res.data.data) {
      console.log('⚠️ [FEED_STORIES_API] Feed stories API returned no data or failed');
      return [];
    }

    const stories = res.data.data as StoryUserGroup[];
    console.log('✅ [FEED_STORIES_API] Successfully parsed stories:', stories.length, 'users');
    console.log('==========================================');
    return stories;
  } catch (error: any) {
    console.log('==========================================');
    console.log('❌ [FEED_STORIES_API] getFeedStories error');
    console.log('==========================================');
    console.log('Error:', error);
    console.log('Error Message:', error?.message);
    console.log('Error Response:', error?.response?.data);
    console.log('Error Status:', error?.response?.status);
    console.log('Error Headers:', error?.response?.headers);
    console.log('==========================================');
    return [];
  }
}

export function useFeedStories() {
  const queryClient = useQueryClient();

  const query = useQuery<StoryUserGroup[]>({
    queryKey: [QUERY_KEYS.feedStories],
    queryFn: getFeedStories,
    staleTime: 30000, // 30 seconds - keep data fresh longer
    gcTime: 5 * 60 * 1000, // 5 minutes - keep in cache longer
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: true,
    // Keep previous data while refetching to prevent blank screen
    placeholderData: (previousData) => previousData || undefined,
    // Ensure we don't show loading state if we have cached data
    notifyOnChangeProps: ['data', 'error'],
  });

  const refetchStories = async () => {
    console.log('==========================================');
    console.log('🔄 REFETCH FEED STORIES API');
    console.log('==========================================');
    console.log('Starting refetch...');
    try {
      const result = await query.refetch();
      console.log('✅ Refetch successful');
      console.log('📥 Refetch API Response:', JSON.stringify(result.data, null, 2));
      console.log('📊 Response Data Length:', Array.isArray(result.data) ? result.data.length : 'N/A');
      if (Array.isArray(result.data) && result.data.length > 0) {
        console.log('📋 Total Users in Response:', result.data.length);
        result.data.forEach((userGroup, index) => {
          console.log(`  User ${index + 1}: ${userGroup.profile?.username || 'Unknown'} - ${userGroup.stories?.length || 0} stories`);
        });
      }
      console.log('==========================================');
      return result;
    } catch (error: any) {
      console.log('==========================================');
      console.log('❌ REFETCH FEED STORIES ERROR');
      console.log('==========================================');
      console.log('Error:', error);
      console.log('Error Message:', error?.message);
      console.log('Error Response:', error?.response?.data);
      console.log('Error Status:', error?.response?.status);
      console.log('==========================================');
      throw error;
    }
  };

  const updateStoriesCache = (updatedUsers: StoryUserGroup[]) => {
    queryClient.setQueryData([QUERY_KEYS.feedStories], updatedUsers);
  };

  return { ...query, refetchStories, updateStoriesCache };
}

export default useFeedStories;