export interface StoryData {
  profile: {
    id: number;
    user_id: string;
    username: string;
    nickname: string;
    profile_photo: string;
  };
  stories: StoryDataItem[];
}

export interface StoryDataItem {
  id: number;
  story_id: string;
  created: string;
  location: {
    name: string | null | undefined;
    city: string | null | undefined;
    state: string | null | undefined;
    country: string | null | undefined;
    latitude: string | null | undefined;
    longitude: string | null | undefined;
  } | null;
  total_likes: number;
  total_comments: number;
  is_liked: boolean;
  story_images: {
    story_id: number;
    image_id: number;
    images: {
      id: number;
      is_paid: boolean;
      filters: string;
      image_url: string;
      image_texts?: {
        text_id: number;
        image_id: number;
        id: number;
        texts: {
          text: string;
          y_align: number;
          x_align: number;
          id: number;
          status: string;
        };
      }[];
    };
  }[];
  story_music: {
    id: number;
    music_url: string;
    created: Date;
    status: string;
  }[];
  allow_comments: boolean;
}

export interface StoryResponceImages {
  id: number;
  story_id: number;
  image_id: number;
  images: {
    id: number;
    is_paid: boolean;
    created: string;
    updated: string;
    image_url: string;
    filters: Record<string, unknown>;
    payment_data: Record<string, unknown>;
    image_texts: {
      text_id: number;
      image_id: number;
      id: number;
      texts: {
        text: string;
        x_align: number;
        y_align: number;
        id: number;
        status: string;
      };
    }[];
  };
}

export interface StoryResponceData {
  id: number;
  view_count: number;
  location_id: number | null;
  updated: string;
  story_id: string;
  user_id: number;
  created: string;
  status: string;
  story_musics: unknown[];
  story_images: StoryResponceImages[];
}

export interface StoryPrivacySettingDate {
  success: boolean;
  data: {
    view_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
    comment_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
    repost_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
    share_privacy: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS' | 'SELECTED_FRIENDS' | 'NOBODY';
    use_global_privacy: boolean;
  };
}

export interface UpdateStoryPrivacyPayload {
  privacy_settings: {
    view_privacy: string;
    reply_privacy: string;
    repost_privacy: string;
    share_privacy: string;
    use_global_privacy: boolean;
  };
}

export interface shareStoryApiProps {
  story_id: string,
  share_type: string
}

export interface CountShareStoryResponse {
  success: boolean;
  data: {
    share_id: number;
    url: string;
  };
}

export interface repostStoryApiProps {
  story_id: string;
  repost_caption: string;
  repost_text_x: number;
  repost_text_y: number;
}


