export interface InfluencerDashboard {
  total_views: number;
  total_likes: number;
  total_comments: number;
  total_shares: number;
  total_followers: number;
  total_posts: number;
  engagement_rate: number;
  reach: number;
  impressions: number;
  updated_at: string;
};

export interface InteractionBreakdown {
  likes: number;
  comments: number;
  reactions: number;
  reposts: number;
  total_interactions: number;
};

export interface EngagementMetrics {
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  engagement_rate: number;
  period: string;
}

export interface GrowthMetrics {
  followers_gained: number;
  followers_lost: number;
  net_growth: number;
  growth_rate: number;
  period: string;
  data_points: Array<{
    date: string;
    followers: number;
  }>;
}

export interface ContentPerformance {
  post_id: string;
  post_type: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  engagement_rate: number;
  reach: number;
  created_at: string;
}

export interface InfluencerStars {
  total_stars: number;
  stars_earned_today: number;
  stars_earned_this_month: number;
  stars_earned_this_year: number;
  star_value: number;
  currency: string;
}

export interface AudienceMetrics {
  total_audience: number;
  demographics: {
    age_groups: Record<string, number>;
    gender: Record<string, number>;
    locations: Array<{
      country: string;
      percentage: number;
    }>;
  };
  active_hours: Array<{
    hour: number;
    activity_percentage: number;
  }>;
}

export interface TopInfluencer {
  user_id: string;
  username: string;
  full_name: string;
  avatar: string;
  rank: number;
  total_stars: number;
  engagement_rate: number;
  followers: number;
}

export interface DashboardMetric {
  growth_rate: number;
  previous_value: number;
  value: number;
}

export type DashboardTimeframe =
  | "today"
  | "yesterday"
  | "last_7_days"
  | "last_30_days"
  | "all_time";

export interface InfluencerDashboardResponse {
  cache_expires_at: string;
  calculated_at: string;

  user_id: number;
  timeframe: DashboardTimeframe;

  content_shared: DashboardMetric;
  earnings: DashboardMetric;
  followers: DashboardMetric;
  interactions: DashboardMetric;
  reach: DashboardMetric;
  stars: DashboardMetric;
}

export interface InteractionByAge {
  user_id: number;
  age_ranges: Array<{
    age_range: string;
    count: number;
    percentage: number;
  }>;
  total_interactions: number;
}

export interface InteractionByCountry {
  user_id: number;
  countries: Array<{
    country: string;
    country_code: string;
    count: number;
    percentage: number;
  }>;
  total_interactions: number;
}
export interface InteractionByMonth {
  user_id: number;
  months: Array<{
    month: string;
    count: number;
    percentage: number;
  }>;
  total_interactions: number;
}
export interface FollowersByAge {
  user_id: number;
  age_ranges: Array<{
    age_range: string;
    count: number;
    percentage: number;
  }>;
  total_followers: number;
}

export interface FollowersByGender {
  user_id: number;
  genders: Array<{
    gender: string;
    count: number;
    percentage: number;
  }>;
  total_followers: number;
}

export interface FollowersByCountry {
  user_id: number;
  countries: Array<{
    country: string;
    country_code: string;
    count: number;
    percentage: number;
  }>;
  total_followers: number;
}

export interface FollowersByGrowthTimeframe {
  count: number;
  growth_rate: number;
  previous_count: number;
  timeframe: string;
}

export interface FollowersByGrowth {
  user_id: number;
  calculated_at: string;
  all_time: FollowersByGrowthTimeframe;
  this_month: FollowersByGrowthTimeframe;
  this_year: FollowersByGrowthTimeframe;
}

export type DateRange =
  | 'all_time'
  | 'last_week'
  | 'last_month'
  | 'last_year'
  | 'custom';

export interface InteractionFilterParams {
  date_range?: DateRange;
  start_date?: string;
  end_date?: string;
  force_refresh?: boolean;
}

export interface InteractionByGenderItem {
  gender: string;
  count: number;
  percentage: number;
}

export interface InteractionByGenderResponse {
  user_id: number;
  genders: InteractionByGenderItem[];
  total_interactions: number;
}

export interface AgeRange {
  age_range: string;
  count: number;
  percentage: number;
}

export interface FollowersByAge {
  user_id: number;
  age_ranges: AgeRange[];
  total_followers: number;
}

export interface GenderCount {
  gender: string;
  count: number;
  percentage: number;
}

export interface FollowersByGender {
  user_id: number;
  genders: GenderCount[];
  total_followers: number;
}

export interface CountryCount {
  country: string;
  count: number;
  percentage: number;
}

export interface FollowersByCountry {
  user_id: number;
  followerCountries: CountryCount[];
  total_followers: number;
}

export interface ReachTotalResponse {
  user_id: number;
  total_reach: number;
  posts_reach: number;
  reels_reach: number;
  stories_reach: number;
}

export interface ReachContentsFilterParams {
  date_range?: DateRange;
  start_date?: string;
  end_date?: string;
  page?: number;
  page_size?: number;
  force_refresh?: boolean;
}

export type ReachContentType = 'post' | 'reel' | 'story';


export interface ReachContentItem {
  content_type: ReachContentType;
  content_uuid: string;
  content_url?: string | undefined | any;
  view_count: number;
  share_date: string;
}

export interface ReachContentsResponse {
  user_id: number;
  contents: ReachContentItem[];
  total_count: number;
  page: number;
  page_size: number;
}
export interface ReachByGenderResponse {
  user_id: number;
  genders: InteractionByGenderItem[];
  total_reach: number;
}

export interface ReachAgeGenderItem {
  age_range: string;
  all_genders: number;
  all_genders_percentage: number;
  male: number;
  male_percentage: number;
  female: number;
  female_percentage: number;
}

export interface ReachByAgeGenderResponse {
  user_id: number;
  age_ranges: ReachAgeGenderItem[];
  total_reach: number;
}

export interface ReachContentTypeItem {
  content_type: ReachContentType;
  count: number;
  percentage: number;
}

export interface ReachByContentTypeResponse {
  user_id: number;
  content_types: ReachContentTypeItem[];
  total_reach: number;
}

export interface FollowersByAgeGenderResponse {
  user_id: number;
  age_ranges: ReachAgeGenderItem[];
  total_followers: number;
}

export type PeriodTab = 'all_time' | 'this_month' | 'this_year';

export type PeriodParams = {
  date_range: 'all_time' | 'last_month' | 'last_year' | 'custom';
  start_date?: string;
  end_date?: string;
};
export interface FollowersRegionItem {
  region: string;
  count: number;
  percentage: number;
}

export interface FollowersByRegionResponse {
  user_id: number;
  filter_type: "country" | "city";
  regions: FollowersRegionItem[];
  total_followers: number;
}
export interface InteractionByFollowerStatus {
  user_id: number;
  followers: {
    status: 'followers';
    count: number;
    percentage: number;
  };
  non_followers: {
    status: 'non_followers';
    count: number;
    percentage: number;
  };
  total_interactions: number;
}

export type ReachType = 'all' | 'view' | 'like' | 'comment' | 'share';
export type SortOrder = 'highest' | 'lowest';
export interface SharedContentsFilterParams {
  reach_type?: ReachType;
  sort_order?: SortOrder;
  date_range?: DateRange;
  start_date?: string;
  end_date?: string;
  page?: number;
  page_size?: number;
  force_refresh?: boolean;
  metrics?: ReachType;
}

export type ContentType = 'post' | 'reel' | 'story';

export interface ReachContentInsightParams {
  content_type: 'post' | 'reel' | 'story';
  content_uuid: string;
  force_refresh?: boolean;
  date_range?: 'all_time' | 'last_week' | 'last_month' | 'last_year' | 'custom';
  start_date?: string;
  end_date?: string;
}


export interface ReachContentInsightResponse {
  user_id: number;
  content_type: ContentType;
  content_uuid: string;
  content_url?: string;
  share_date: string;
  view_count: number;
  like_count: number;
  comment_count: number;
  share_count: number;
  total_interactions: number;
  views_by_follower_status: {
    followers_views: number;
    followers_percentage: number;
    non_followers_views: number;
    non_followers_percentage: number;
  };
}

export type FollowersActivityView = 'hours' | 'days';

export interface FollowersActivityParams {
  view: FollowersActivityView;
  day?: string; // required when view = 'hours' (e.g. "tuesday")
  force_refresh?: boolean;
}
export interface FollowersActivityItem {
  label: string;
  percent: number;
}

export interface FollowersActivityResponse {
  view: FollowersActivityView;
  day?: string;
  data: FollowersActivityItem[];
}
export interface ProfileActivityMetric {
  count: number;
  percent: number;
}

export interface ProfileActivityResponse {
  profileActivityCount: number;
  profileVisits: ProfileActivityMetric;
  externalLinkTaps: ProfileActivityMetric;
}
export interface StarByCountry {
  country: string;
  count: number;
  percentage: number;
}

export interface StarsByCountryResponse {
  items: StarByCountry[];
}

export interface ContentItem {
  content_type: string;
  content_uuid: string;
  content_url: string;
  view_count: number;
  like_count: number;
  comment_count: number;
  share_count: number;
  share_date: string;
}

export interface ContentSharedResponse {
  user_id: number;
  contents: ContentItem[];
  total_count: number;
  page: number;
  page_size: number;
}

export interface ViewsByFollowerStatus {
  followers_views: number;
  followers_percentage: number;
  non_followers_views: number;
  non_followers_percentage: number;
}
export interface NavigationStats {
  forward: number;
  nextStory: number;
  exited: number;
}

export interface ProfileActivity {
  profile_visits: number;
  external_link_taps: number;
}

export interface ContentInsightResponse {
  user_id: number;
  content_type: string;
  content_uuid: string;
  content_url: string;
  share_date: string;
  view_count: number;
  like_count: number;
  comment_count: number;
  share_count: number;
  total_interactions: number;
  views_by_follower_status: ViewsByFollowerStatus;
  navigation: NavigationStats;
  profile_activity: ProfileActivity;
}
