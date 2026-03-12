export interface ReelsData {
  id: number;
  reel_id: string;
  is_saved: boolean;
  location: {
    name: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  } | null;
  caption: string;
  hashtags: string[];
  mentioned_users: Record<
    string,
    {
      id: number;
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
    }
  >;
  people: Record<
    string,
    {
      id: number;
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
    }
  > | null;
  total_likes: number;
  total_comments: number;
  total_views: number;
  total_shares: number;
  is_liked: boolean;
  allow_comments: boolean;
  show_likes: boolean;
  show_shares: boolean;
  allow_download: boolean;
  privacy_status: 'CLOSE_FRIENDS' | 'EVERYONE' | 'FOLLOWERS';
  blocked_people: Record<string, string>;
  cover: string | null;
  reel_images: {
    reel_id: number;
    image_id: number;
    images: {
      id: number;
      is_paid: boolean;
      filters: string;
      image_url: string;
    };
    texts: ReelTextsData[];
    stickers: ReelStickersData[];
  }[];
  reel_music:
    | []
    | {
        id: number;
        reel_id: number;
        music_id: number;
        volume: number;
        start_time: null | string | number;
        end_time: null | string | number;
        music: {
          id: number;
          music_url: string;
          created: Date;
          status: string;
        };
      }[];
  poll: {
    id: number;
    question: string;
    answers: {
      id: number;
      answer: string;
    }[];
    anonymous: boolean;
    multiple_choice: boolean;
    vote_change: boolean;
    end_time: string | null;
    is_answered: boolean;
    total_answers: number;
    answers_percents: any;
    user_answers: any;
    status: string;
  } | null;
  created: string;
  profile: {
    id: number;
    user_id: string;
    username: string;
    nickname: string;
    profile_photo: string;
    followed: boolean;
  };
}

export interface ReelTextsData {
  id: number;
  content: number;
  text: 'TEST';
  x_align: number;
  y_align: number;
  rotate: number;
  size: number;
  color_hex: string;
  background_hex: string;
  font_family: string;
  start_time: string;
  end_time: string;
  status: string;
}

export interface ReelStickersData {
  id: number;
  content: number;
  sticker_url: string;
  x_align: number;
  y_align: number;
  rotate: number;
  width: number;
  height: number;
  start_time: string;
  end_time: string;
  status: string;
}

export interface FeedReelsData {
  success: boolean;
  data: ReelsData[];
}

export interface SelectDraftData {
  success: boolean;
  data: ReelsData[];
}

export interface OneReelData {
  success: boolean;
  data: ReelsData;
}
