import { FollowersActivityParams, InteractionFilterParams, ReachContentInsightParams, ReachContentsFilterParams, SharedContentsFilterParams } from "./types";

export const INFLUENCER_QUERY_KEYS = {
  dashboard: ['influencer', 'dashboard'] as const,
  influencerMyDashboard: (timeframe: "all_time" | "this_month" | "this_year" = "all_time", forceRefresh?: boolean) =>
    ['influencer', 'my-dashboard', timeframe, forceRefresh ?? false] as const,
  interactionBreakdown: (params?: InteractionFilterParams) =>
    ['influencer', 'interaction-breakdown', params] as const,
  interactionByAge: (params?: InteractionFilterParams) =>
    ['influencer', 'interaction-by-age', params] as const,
  interactionByGender: (params?: InteractionFilterParams) =>
    ['influencer', 'interaction-by-gender', params] as const,
  interactionByCountry: (params?: InteractionFilterParams) =>
    ['influencer', 'interaction-by-country', params] as const,
  interactionByMonth: (params?: InteractionFilterParams) =>
    ['influencer', 'interaction-by-month', params] as const,
  followersByAge: (params?: { date_range?: string; start_date?: string; end_date?: string; force_refresh?: boolean }) =>
    ['influencer', 'followers-by-age', params] as const,
  followersByGender: (params?: { date_range?: string; start_date?: string; end_date?: string; force_refresh?: boolean }) =>
    ['influencer', 'followers-by-gender', params] as const,
  followersByCountry: (params?: InteractionFilterParams) => ['influencer', 'followers-by-country', params] as const,
  followersByGrowth: (params?: InteractionFilterParams) =>
    ['influencer', 'followers-by-growth', params] as const,
  reachTotal: (params?: InteractionFilterParams) =>
    ['influencer', 'reach-total', params] as const,
  reachContents: (params?: ReachContentsFilterParams) =>
    ['influencer', 'reach-contents', params] as const,
  reachByGender: (params?: InteractionFilterParams) =>
    ['influencer', 'reach-by-gender', params] as const,
  reachByAgeGender: (params?: InteractionFilterParams) =>
    ['influencer', 'reach-by-age-gender', params] as const,
  reachByContentType: (params?: InteractionFilterParams) =>
    ['influencer', 'reach-by-content-type', params] as const,
  followersByAgeGender: (params?: InteractionFilterParams) =>
    ['influencer', 'followers-by-age-gender', params] as const,
  interactionByAgeGender: (params?: InteractionFilterParams) =>
    ['influencer', 'interaction-by-age-gender', params] as const,
  followersByRegion: (params?: unknown) => ['followersByRegion', params],
  interactionByRegion: (params?: unknown) => ['interactionByRegion', params],
  interactionByFollowerStatus: (params?: InteractionFilterParams) => [
    'influencer',
    'interactionByFollowerStatus',
    params,
  ],
  reachByFollowerStatus: (params?: InteractionFilterParams) => [
    'influencer',
    'reachByFollowerStatus',
    params,
  ],
  reachContentInsight: (params: ReachContentInsightParams) =>
    [
      'influencer',
      'reach-content-insight',
      params.content_type,
      params.content_uuid,
      params.force_refresh ?? false,
    ] as const,
  followersActivity: (params?: FollowersActivityParams) =>
    ['influencer', 'followers-activity', params] as const,
  profileActivity: ['influencer', 'reach', 'profile-activity'] as const,
  starsByCountry: ['influencer', 'stars-by-country'] as const,
  contentShared: (params?: SharedContentsFilterParams) =>
    ['influencer', 'content-shared', params] as const,
  contentInsight: (content_type: string, content_uuid: string, params?: InteractionFilterParams) =>
    ['influencer', 'content-insight', content_type, content_uuid, params] as const,
};
