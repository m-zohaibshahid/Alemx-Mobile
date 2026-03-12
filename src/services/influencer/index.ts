import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { influencerConfig } from './config';
import type {
  InfluencerDashboard,
  EngagementMetrics,
  GrowthMetrics,
  ContentPerformance,
  InfluencerStars,
  AudienceMetrics,
  TopInfluencer,
  InteractionBreakdown,
  InteractionByAge,
  InteractionByCountry,
  FollowersByAge,
  FollowersByGender,
  FollowersByCountry,
  FollowersByGrowth,
  InteractionFilterParams,
  InteractionByMonth,
  InteractionByGenderResponse,
  ReachTotalResponse,
  ReachContentsFilterParams,
  ReachContentsResponse,
  ReachByGenderResponse,
  ReachByAgeGenderResponse,
  ReachByContentTypeResponse,
  FollowersByAgeGenderResponse,
  FollowersByRegionResponse,
  InteractionByFollowerStatus,
  SharedContentsFilterParams,
  ReachContentInsightParams,
  ReachContentInsightResponse,
  FollowersActivityResponse,
  FollowersActivityParams,
  ProfileActivityResponse,
  StarsByCountryResponse,
  ContentSharedResponse,
  ContentInsightResponse,
} from './types';
import { INFLUENCER_QUERY_KEYS } from './query';

export type {
  InfluencerDashboard,
  EngagementMetrics,
  GrowthMetrics,
  ContentPerformance,
  InfluencerStars,
  AudienceMetrics,
  TopInfluencer,
  FollowersByAge,
  FollowersByGender,
  FollowersByCountry,
  FollowersByGrowth,
};

export async function getInfluencerMyDashboard(
  params?: { timeframe?: "all_time" | "this_month" | "this_year"; force_refresh?: boolean }
): Promise<InfluencerDashboard> {
  const response = await client.get(influencerConfig.influencerMyDashboard, { params });
  return response.data;
};

export async function getInteractionBreakdown(
  params?: InteractionFilterParams
): Promise<InteractionBreakdown> {
  const response = await client.get(
    influencerConfig.influencerInteractionBreakDown,
    { params }
  );

  return response.data;
}

export async function getInteractionByAge(
  params?: InteractionFilterParams
): Promise<InteractionByAge> {
  const response = await client.get(
    influencerConfig.interactionByAge,
    { params }
  );

  return response.data;
}


export async function getInteractionByGender(
  params?: InteractionFilterParams
): Promise<InteractionByGenderResponse> {
  const response = await client.get(
    influencerConfig.interactionByGender,
    { params }
  );

  return response.data;
}

export async function getContentShared(
  params?: SharedContentsFilterParams
): Promise<ContentSharedResponse> {
  const response = await client.get<ContentSharedResponse>(
    influencerConfig.contentShared,
    { params }
  );
  return response.data;
}

export async function getContentInsight(
  params: ReachContentInsightParams
): Promise<any> {
  const { content_type, content_uuid, force_refresh, date_range, start_date, end_date } = params;
  const response = await client.get(
    `${influencerConfig.getContentInsights}/${content_type}/${content_uuid}`,
    {
      params: { force_refresh, date_range, start_date, end_date }
    }
  );
  return response.data;
}

export async function getInteractionByCountry(
  params?: InteractionFilterParams
): Promise<InteractionByCountry> {
  const response = await client.get(
    influencerConfig.interactionByCountry,
    { params }
  );
  return response.data;
}

export async function getInteractionByMonth(
  params?: InteractionFilterParams
): Promise<InteractionByMonth> {
  const response = await client.get(
    influencerConfig.interactionByMonth,
    { params }
  );
  return response.data;
}

export async function getFollowersByAge(
  params?: InteractionFilterParams
): Promise<FollowersByAge> {
  const response = await client.get(influencerConfig.followersByAge, { params });
  return response.data;
}

export async function getFollowersByGender(
  params?: InteractionFilterParams
): Promise<FollowersByGender> {
  const response = await client.get(influencerConfig.followersByGender, { params });
  return response.data;
}

export async function getFollowersByCountry(
  params?: InteractionFilterParams
): Promise<FollowersByCountry> {
  const response = await client.get(influencerConfig.followersByCountry, { params });
  return response.data;
}

export async function getFollowersByGrowth(
  params?: InteractionFilterParams
): Promise<FollowersByGrowth> {
  const response = await client.get(
    influencerConfig.followersByGrowth,
    { params }
  );
  return response.data;
}

export async function getReachTotal(
  params?: InteractionFilterParams
): Promise<ReachTotalResponse> {
  const response = await client.get(
    influencerConfig.reachTotal,
    { params }
  );

  return response.data;
}

export async function getReachContents(
  params?: SharedContentsFilterParams
): Promise<ReachContentsResponse> {
  const response = await client.get(
    influencerConfig.reachContents,
    { params }
  );

  return response.data;
}

export async function getReachByGender(
  params?: InteractionFilterParams
): Promise<ReachByGenderResponse> {
  const response = await client.get(
    influencerConfig.reachByGender,
    { params }
  );

  return response.data;
}

export async function getReachByAgeGender(
  params?: InteractionFilterParams
): Promise<ReachByAgeGenderResponse> {
  const response = await client.get(
    influencerConfig.reachByAgeGender,
    { params }
  );

  return response.data;
}

export async function getReachByContentType(
  params?: InteractionFilterParams
): Promise<ReachByContentTypeResponse> {
  const response = await client.get(
    influencerConfig.reachByContentType,
    { params }
  );
  return response.data;
}

export async function getFollowersByAgeGender(
  params?: InteractionFilterParams
): Promise<FollowersByAgeGenderResponse> {
  const response = await client.get(
    influencerConfig.followersByAgeGender,
    { params }
  );

  return response.data;
}

export async function getInteractionByAgeGender(
  params?: InteractionFilterParams
): Promise<FollowersByAgeGenderResponse> {
  const response = await client.get(
    influencerConfig.interactionByAgeGender,
    { params }
  );

  return response.data;
}

export async function getFollowersByRegion(
  params?: InteractionFilterParams & {
    filter_type?: "country" | "city";
    date_range?: "all_time" | "last_week" | "last_month" | "last_year" | "custom";
    start_date?: string;
    end_date?: string;
    force_refresh?: boolean;
  }
): Promise<FollowersByRegionResponse> {
  const response = await client.get(
    influencerConfig.followersByRegion,
    { params }
  );

  return response.data;
}


export async function getInteractionsByRegion(
  params?: InteractionFilterParams & {
    filter_type?: "country" | "city";
    date_range?: "all_time" | "last_week" | "last_month" | "last_year" | "custom";
    start_date?: string;
    end_date?: string;
    force_refresh?: boolean;
  }
): Promise<FollowersByRegionResponse> {
  const response = await client.get(
    influencerConfig.interactionByRegion,
    { params }
  );

  return response.data;
}

export async function getInteractionByFollowerStatus(
  params?: InteractionFilterParams
): Promise<InteractionByFollowerStatus> {
  const response = await client.get(
    influencerConfig.interactionByFollowerStatus,
    { params }
  );

  return response.data;
}

export async function getReachByFollowerStatus(
  params?: InteractionFilterParams
): Promise<InteractionByFollowerStatus> {
  const response = await client.get(
    influencerConfig.reachByFollowerStatus,
    { params }
  );

  return response.data;
}

export async function getSharedContents(
  params?: SharedContentsFilterParams
): Promise<ReachContentsResponse> {
  const response = await client.get(
    influencerConfig.reachContents,
    { params }
  );

  return response.data;
}

export async function getReachContentInsight(
  params: ReachContentInsightParams
): Promise<ReachContentInsightResponse> {
  const { content_type, content_uuid, ...query } = params;

  const response = await client.get(
    `${influencerConfig.reachContentInsight}/${content_type}/${content_uuid}`,
    { params: query }
  );

  return response.data;
}

export async function getFollowersActivity(
  params: FollowersActivityParams
): Promise<FollowersActivityResponse> {
  const response = await client.get(
    influencerConfig.followersActivity,
    { params }
  );
  return response.data;
}

export async function getProfileActivity(): Promise<ProfileActivityResponse> {
  const response = await client.get(
    influencerConfig.profileActivity
  );
  return response.data;
}

export async function getStarsByCountry(): Promise<StarsByCountryResponse> {
  const response = await client.get(influencerConfig.starsReceivedByCountry);
  return response.data;
}

export function useInfluencerMyDashboard(
  options?: {
    enabled?: boolean;
    timeframe?: "all_time" | "this_month" | "this_year";
    forceRefresh?: boolean;
  }
) {
  const { enabled = true, timeframe = "all_time", forceRefresh = false } = options || {};

  return useQuery<InfluencerDashboard>({
    queryKey: INFLUENCER_QUERY_KEYS.influencerMyDashboard(timeframe, forceRefresh),
    queryFn: () => getInfluencerMyDashboard({ timeframe, force_refresh: forceRefresh }),
    enabled,
    staleTime: 1000 * 60 * 10,
  });
}

export function useInteractionBreakdown(
  params?: InteractionFilterParams,
  options?: {
    enabled?: boolean;
  }
) {
  const { enabled = true } = options || {};

  return useQuery<InteractionBreakdown>({
    queryKey: INFLUENCER_QUERY_KEYS.interactionBreakdown(params),
    queryFn: () => getInteractionBreakdown(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useInteractionByAge(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<InteractionByAge>({
    queryKey: INFLUENCER_QUERY_KEYS.interactionByAge(params),
    queryFn: () => getInteractionByAge(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useInteractionByGender(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery({
    queryKey: INFLUENCER_QUERY_KEYS.interactionByGender(params),
    queryFn: () => getInteractionByGender(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useInteractionByCountry(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<InteractionByCountry>({
    queryKey: INFLUENCER_QUERY_KEYS.interactionByCountry(params),
    queryFn: () => getInteractionByCountry(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useInteractionByMonth(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<InteractionByMonth>({
    queryKey: INFLUENCER_QUERY_KEYS.interactionByMonth(params),
    queryFn: () => getInteractionByMonth(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useFollowersByAge(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<FollowersByAge>({
    queryKey: INFLUENCER_QUERY_KEYS.followersByAge(params),
    queryFn: () => getFollowersByAge(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useFollowersByGender(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<FollowersByGender>({
    queryKey: INFLUENCER_QUERY_KEYS.followersByGender(params),
    queryFn: () => getFollowersByGender(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useFollowersByCountry(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<FollowersByCountry>({
    queryKey: INFLUENCER_QUERY_KEYS.followersByCountry(params),
    queryFn: () => getFollowersByCountry(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useFollowersByGrowth(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<FollowersByGrowth>({
    queryKey: INFLUENCER_QUERY_KEYS.followersByGrowth(params),
    queryFn: () => getFollowersByGrowth(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useReachTotal(
  params?: InteractionFilterParams,
  options?: {
    enabled?: boolean;
  }
) {
  const { enabled = true } = options || {};

  return useQuery<ReachTotalResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.reachTotal(params),
    queryFn: () => getReachTotal(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useReachContents(
  params?: ReachContentsFilterParams,
  options?: {
    enabled?: boolean;
  }
) {
  const { enabled = true } = options || {};

  return useQuery<ReachContentsResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.reachContents(params),
    queryFn: () => getReachContents(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useReachByGender(
  params?: InteractionFilterParams,
  options?: {
    enabled?: boolean;
  }
) {
  const { enabled = true } = options || {};

  return useQuery<ReachByGenderResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.reachByGender(params),
    queryFn: () => getReachByGender(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useReachByAgeGender(
  params?: InteractionFilterParams,
  options?: {
    enabled?: boolean;
  }
) {
  const { enabled = true } = options || {};

  return useQuery<ReachByAgeGenderResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.reachByAgeGender(params),
    queryFn: () => getReachByAgeGender(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useReachByContentType(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<ReachByContentTypeResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.reachByContentType(params),
    queryFn: () => getReachByContentType(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useFollowersByAgeGender(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<FollowersByAgeGenderResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.followersByAgeGender(params),
    queryFn: () => getFollowersByAgeGender(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useInteractionByAgeGender(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<FollowersByAgeGenderResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.interactionByAgeGender(params),
    queryFn: () => getInteractionByAgeGender(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useFollowersByRegion(
  params?: InteractionFilterParams & {
    filter_type?: "country" | "city";
    date_range?: "all_time" | "last_week" | "last_month" | "last_year" | "custom";
    start_date?: string;
    end_date?: string;
    force_refresh?: boolean;
  },
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<FollowersByRegionResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.followersByRegion(params),
    queryFn: () => getFollowersByRegion(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useInteractionByRegion(
  params?: InteractionFilterParams & {
    filter_type?: "country" | "city";
    date_range?: "all_time" | "last_week" | "last_month" | "last_year" | "custom";
    start_date?: string;
    end_date?: string;
    force_refresh?: boolean;
  },
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<FollowersByRegionResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.interactionByRegion(params),
    queryFn: () => getInteractionsByRegion(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}
export function useInteractionByFollowerStatus(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<InteractionByFollowerStatus>({
    queryKey: INFLUENCER_QUERY_KEYS.interactionByFollowerStatus(params),
    queryFn: () => getInteractionByFollowerStatus(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useReachByFollowerStatus(
  params?: InteractionFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<InteractionByFollowerStatus>({
    queryKey: INFLUENCER_QUERY_KEYS.reachByFollowerStatus(params),
    queryFn: () => getReachByFollowerStatus(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useSharedContents(
  params?: SharedContentsFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<ReachContentsResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.reachContents(params),
    queryFn: () => getSharedContents(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useReachContentInsight(
  params: ReachContentInsightParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<ReachContentInsightResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.reachContentInsight(params),
    queryFn: () => getReachContentInsight(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}
export function useFollowersActivity(
  params: FollowersActivityParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery<FollowersActivityResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.followersActivity(params),
    queryFn: () => getFollowersActivity(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useProfileActivity(options?: { enabled?: boolean }) {
  const { enabled = true } = options || {};

  return useQuery<ProfileActivityResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.profileActivity,
    queryFn: getProfileActivity,
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useStarsByCountry(options?: { enabled?: boolean }) {
  const { enabled = true } = options || {};
  return useQuery<StarsByCountryResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.starsByCountry,
    queryFn: getStarsByCountry,
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useContentShared(
  params?: SharedContentsFilterParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useInfiniteQuery<ContentSharedResponse>({
    queryKey: INFLUENCER_QUERY_KEYS.contentShared(params),

    initialPageParam: 1,

    queryFn: ({ pageParam }) =>
      getContentShared({
        ...params,
        page: pageParam as number,
        page_size: 20,
      }),

    getNextPageParam: (lastPage) => {
      const totalPages = Math.ceil(
        lastPage.total_count / lastPage.page_size
      );

      return lastPage.page < totalPages
        ? lastPage.page + 1
        : undefined;
    },

    enabled,
    staleTime: 1000 * 60 * 15,
  });
}

export function useContentInsight(
  params: ReachContentInsightParams,
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options || {};

  return useQuery({
    queryKey: INFLUENCER_QUERY_KEYS.reachContentInsight(params),
    queryFn: () => getContentInsight(params),
    enabled,
    staleTime: 1000 * 60 * 15,
  });
}
