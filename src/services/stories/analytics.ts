import { useQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { StoryConfig } from './config';

// 1) Track Story View
export async function trackStoryView(storyId: string) {
  const res = await client.post(`${StoryConfig.viewStory}${storyId}`);
  return res.data as { success: boolean; message: string };
}

// 2) Get Story Analytics Overview
export async function fetchStoryAnalytics(
  storyId: string,
  filter: 'TODAY' | 'THIS_WEEK' | 'THIS_MONTH' | 'ALL_TIME' = 'THIS_WEEK'
) {
  const res = await client.get(
    `${StoryConfig.storyAnalytics}${storyId}?data_filter=${filter}`
  );
  return res.data as {
    success: boolean;
    filter_type: string;
    data: {
      total_views: number;
      total_likes: number;
      total_comments: number;
      total_shares: number;
      period_views: number;
      period_likes: number;
      period_comments: number;
      period_shares: number;
    };
  };
}

export function useStoryAnalytics(
  storyId: string,
  filter: 'TODAY' | 'THIS_WEEK' | 'THIS_MONTH' | 'ALL_TIME' = 'THIS_WEEK'
) {
  return useQuery({
    queryKey: [QUERY_KEYS.storyAnalytics, storyId, filter],
    queryFn: () => fetchStoryAnalytics(storyId, filter),
    enabled: !!storyId
  });
}

// 3) Views by Country
export async function fetchStoryViewsByCountry(storyId: string) {
  const res = await client.get(`${StoryConfig.storyViewsByCountry}${storyId}`);
  return res.data as {
    success: boolean;
    data: { country: string; views: number }[];
  };
}
export function useStoryViewsByCountry(storyId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.storyViewsByCountry, storyId],
    queryFn: () => fetchStoryViewsByCountry(storyId),
    enabled: !!storyId
  });
}

// 4) Views by City
export async function fetchStoryViewsByCity(storyId: string) {
  const res = await client.get(`${StoryConfig.storyViewsByCity}${storyId}`);
  return res.data as {
    success: boolean;
    data: { city: string; state: string; country: string; views: number }[];
  };
}
export function useStoryViewsByCity(storyId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.storyViewsByCity, storyId],
    queryFn: () => fetchStoryViewsByCity(storyId),
    enabled: !!storyId
  });
}

// 5) Story Viewers (paginated)
export async function fetchStoryViewers(storyId: string, page = 1, limit = 10) {
  const res = await client.get(
    `${StoryConfig.storyViewers}${storyId}?page=${page}&limit=${limit}`
  );
  return res.data as {
    success: boolean;
    data: {
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
      country: string;
      city: string;
      state: string;
      viewed_at: string;
    }[];
    total: number;
  };
}

export async function fetchStoryLikes(
  storyId: string,
  page = 1,
  limit = 10,
  keyword = ''
) {
  const search = keyword ? `&keyword=${encodeURIComponent(keyword)}` : '';
  const res = await client.get(
    `${StoryConfig.storyLikes}${storyId}?page=${page}&limit=${limit}${search}`
  );
  return res.data as {
    success: boolean;
    data: {
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
      is_follower: boolean;
      is_following: boolean;
    }[];
    total: number;
  };
}

// 7) Share Story
export async function shareStory(body: {
  story_id: string;
  share_type?: 'EXTERNAL' | 'STORY_RESHARE';
}) {
  const res = await client.post(StoryConfig.storyShare, {
    story_id: body.story_id,
    share_type: body.share_type ?? 'EXTERNAL'
  });
  return res.data as { success: boolean; data: { share_id: number } };
}

// 8) Get Story Shares
export async function fetchStoryShares(storyId: string, page = 1, limit = 10, search: string) {
  const res = await client.get(
    `${StoryConfig.storyShares}${storyId}?page=${page}&limit=${limit}`
  );
  return res.data as {
    success: boolean;
    data: {
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
      share_type: 'EXTERNAL' | 'STORY_RESHARE';
      shared_at: string;
    }[];
    total: number;
  };
}
