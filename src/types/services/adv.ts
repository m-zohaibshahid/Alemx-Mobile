import { PostData } from './posts';

interface LocationData {
  name: string | null | undefined;
  city: string | null | undefined;
  state: string | null | undefined;
  country: string | null | undefined;
  latitude: string | null | undefined;
  longitude: string | null | undefined;
}

export interface GetOneAdv {
  success: boolean;
  data: {
    id: number;
    post: PostData;
    campaign_name: string;
    unique_users: number;
    target_action: 'REACH' | 'ENGAGEMENT' | 'GO TO PROFILE';
    times_to_repeat: 'ONCE' | 'TWICE A WEEK' | 'THREE TIMES A WEEK';
    gender: 'ALL' | 'MALE' | 'FEMALE';
    place_to_publish: 'FEED' | 'POST' | 'STORY';
    interests:
      | {
          interests: string[];
        }
      | {};
    user_location: string;
    min_age: number;
    max_age: number;
    created_at: Date;
    updated_at: Date;
    status: 'DRAFT';
    changed_status: 'NOT_CHANGED';
  };
}

export interface AddAdvDataSend {
  post: {
    caption: string;
    hashtags: string[];
    location: LocationData | null;
    paid_caption: number | null;
    allow_comments: boolean;
    images: number[];
  };
  campaign_name: string;
  unique_users: number;
  target_action: 'REACH' | 'ENGAGEMENT' | 'GO_TO_PROFILE';
  times_to_repeat: 'ONCE' | 'TWICE' | 'THREE';
  gender: 'ALL' | 'MALE' | 'FEMALE';
  place_to_publish: 'FEED' | 'POST' | 'STORY';
  interests:
    | {
        interests: string[];
      }
    | {};
  user_location: string;
  min_age: number;
  max_age: number;
  status: 'DRAFT';
}

export interface EditAdvDataSend {
  post: {
    caption: string;
    hashtags: string[];
    location: LocationData | null;
    paid_caption: number | null;
    allow_comments: boolean;
    post_images: any[];
  };
  campaign_name: string;
  unique_users: number;
  target_action: 'REACH' | 'ENGAGEMENT' | 'GO_TO_PROFILE';
  times_to_repeat: 'ONCE' | 'TWICE' | 'THREE';
  gender: 'ALL' | 'MALE' | 'FEMALE';
  place_to_publish: 'FEED' | 'POST' | 'STORY';
  interests:
    | {
        interests: string[];
      }
    | {};
  user_location: string;
  min_age: number;
  max_age: number;
  status: 'DRAFT';
}

export interface CampaingStatisticData {
  campaign_id: number;
  post: {
    id: number;
    caption: string;
    hashtags: string[];
    paid_caption: string | null;
    allow_comments: boolean;
    created: Date;
    status: string;
    post_id: string;
    user_id: number;
    view_count: number;
    is_saved: boolean;
    is_liked: boolean;
    is_ads: boolean;
    updated: Date;
    location: {
      name: string;
      city: string;
      state: string;
      country: string;
      latitude: number;
      longitude: number;
    } | null;
    total_likes: number;
    total_comments: number;
    total_reposts: number;
    profile_data: {
      user_id: string;
      username: string;
      nickname: string;
      is_stared: boolean;
      is_followed: boolean;
      profile_photo: string;
    };
    post_images: {
      id: number;
      image_id: number;
      post_id: number;
      images: {
        id: number;
        is_paid: boolean;
        filters: string;
        image_url: string;
        payment_data: null;
      };
    }[];
  };
  unique_users: number;
  unique_users_required: number;
  reach: number;
  interactions: number;
  male_percentage: number;
  female_percentage: number;
  country_percent: {
    [key: string]: number;
  };
  age_percentages: {
    '18-24': number;
    '25-34': number;
    '35-44': number;
    '45-54': number;
    '55-74': number;
    '75+': number;
  };
}
