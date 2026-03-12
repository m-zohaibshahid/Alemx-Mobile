export interface PollVoteRequest {
  poll_id: number;
  post_id: string;
  option_ids: number[];
}

export interface PollVoteResponse {
  success: boolean;
  message: string;
  poll: Poll;
}

export interface Location {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  state: string;
}

export interface PollOption {
  id: number;
  option_text: string;
  vote_count: number;
  percentage: number;
}

export interface Poll {
  id: number;
  question: string;
  options: PollOption[];
  anonymous: boolean;
  multiple_choice: boolean;
  vote_change: boolean;
  end_time: string | null;
  status: 'ACTIVE' | 'ENDED';
  total_votes: number;
}

export interface PostData {
  id: number;
  caption: string;
  hashtags: string[];
  paid_caption: string | null;
  allow_comments: boolean;
  is_notification_on?: boolean;
  created: string;
  status: string;
  post_id: string;
  user_id: number;
  view_count: number;
  total_likes: number;
  total_comments: number;
  total_reposts: number;
  is_liked: boolean;
  is_archive: boolean;
  location: {
    name: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  } | null;
  is_saved: boolean;
  is_ads: boolean;
  is_rec: boolean;
  is_pin: boolean;
  updated: string;
  profile_data: {
    user_id: string;
    username: string;
    nickname: string;
    profile_photo: string | null;
    is_stared: boolean;
    is_followed: boolean;
  };
  post_images: {
    id: number;
    image_id: number;
    post_id: number;
    /**
     * Backend flag telling us where this media came from when creating the post:
     * - "images" => from `images` array (normal media)
     * - "file"   => from `file` array (documents / attachments)
     * Older posts may not have this field.
     */
    source?: 'images' | 'file' | string;
    images: {
      id: number;
      is_paid: boolean;
      filters: string | null;
      image_url: string;
      payment_data: {
        price: number | null;
        asset: string | null;
      };
    };
  }[];
  mentioned_users?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
  poll: Poll | null;

}

export interface UserPostData {
  success: boolean;
  data: {
    posts: PostData[];
    total_posts: number;
  };
}

export interface SearchPostsData {
  success: boolean;
  posts: {
    data: PostData[];
  };
  total: number;
}

export interface SavedPostData {
  success: boolean;
  data: {
    // posts: PostData[];
    posts: {
      id: number;
      post_id: number;
      profile_id: number;
      post: PostData;
    }[];
    total_posts: number;
  };
}

export interface FeedPostsData {
  success: boolean;
  posts: Posts;
  total_posts: number;
}

export interface Posts {
  data: PostData[];
}

export interface OnePostData {
  success: boolean;
  data: {
    post: PostData;
  };
}

export interface AllPostData{
  success: boolean;
  data: {
    posts: PostData[];
  };
}

export interface PostsByLocationData {
  success: boolean;
  data: {
    posts: PostData[];
    total_posts: number;
  };
}

export interface PostPrivacySettingsData {
  success: boolean;
  data: {
    view_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
    comment_privacy:'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
    repost_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
    share_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
    use_global_privacy: boolean;
  };
}

export interface PollOption {
  id: number;
  option_text: string;
  vote_count: number;
  percentage: number;
}

export interface PollData {
  id: number;
  question: string;
  options: PollOption[];
  anonymous: boolean;
  multiple_choice: boolean;
  vote_change: boolean;
  end_time: string | null;
  status: 'ACTIVE' | 'INACTIVE' | 'ENDED';
  total_votes: number;
}

export interface PollVoteResponse {
  success: boolean;
  message: string;
  poll: Poll;
}

export interface PollVoteRequest {
  poll_id: number;
  option_ids: number[];
}

export interface PollDataResponse {
  success: boolean;
  data: PollData;
}

export interface PollVoteStatusResponse {
  success: boolean;
  has_voted: boolean;
  message: string;
}
