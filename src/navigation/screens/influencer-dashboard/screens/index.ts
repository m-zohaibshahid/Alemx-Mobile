export interface Stats {
  total: number;
  change: string;
  isPositive: boolean;
}

export interface ChartData {
  data: number[];
  labels: string[];
}

export interface GrowthBreakdown {
  overall: number;
  follows: number;
  unfollows: number;
}

export interface GenderData {
  male: number;
  female: number;
}

export interface AgeRangeData {
  range: string;
  percentage: number;
}

export interface LocationData {
  name: string;
  percentage: number;
}

export interface LocationsData {
  cities: LocationData[];
  countries: LocationData[];
}

export interface ActiveTimesData {
  hours: { time: string; percentage: number }[];
  days: { day: string; percentage: number }[];
}

export interface FollowersData {
  stats: Stats;
  chartData: ChartData;
  growthBreakdown: GrowthBreakdown;
  gender: GenderData;
  ageRanges: {
    all: AgeRangeData[];
    male: AgeRangeData[];
    female: AgeRangeData[];
  };
  locations: LocationsData;
  activeTimes: ActiveTimesData;
}

export interface InteractionStats {
  total: number;
  change: string;
  isPositive: boolean;
}

export interface InteractionTypeData {
  type: string;
  count: number;
  percentage: number;
}

export interface DemographicData {
  label: string;
  percentage: number;
}

export interface Demographics {
  age: DemographicData[];
  gender: DemographicData[];
  location: DemographicData[];
}

export interface InteractionsData {
  stats: InteractionStats;
  chartData: ChartData;
  interactionTypes: InteractionTypeData[];
  demographics: Demographics;
}

export interface ContentTypeBreakdown {
  posts: number;
  reels: number;
  stories: number;
}

export interface FollowerBreakdown {
  followers: number;
  nonFollowers: number;
}

export interface TopContent {
  id: string;
  imageUrl: string;
  reach: string;
  date: string;
  type: 'post' | 'reel' | 'story';
}

export interface ProfileActivity {
  profileVisits: number;
  profileVisitsPercentage: number;
  externalLinkTaps: number;
  externalLinkTapsPercentage: number;
}

export interface ReachData {
  stats: Stats;
  chartData: ChartData;
  contentTypeBreakdown: ContentTypeBreakdown;
  followerBreakdown: FollowerBreakdown;
  ageRanges: {
    all: AgeRangeData[];
    male: AgeRangeData[];
    female: AgeRangeData[];
  };
  gender: GenderData;
  locations: LocationsData;
  topContent: TopContent[];
  profileActivity: ProfileActivity;
}

export interface StarsData {
  receivedStats: Stats;
  givenStats: Stats;
  chartData: ChartData;
  totalStarCount: number;
}
