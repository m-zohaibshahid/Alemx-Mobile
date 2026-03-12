export interface PostType {
  id: string;
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
}

export interface Location {
  name: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  address?: string;
}

export interface AddPostSendData {
  caption: string;
  hashtags?: string[] | null;
  paid_caption?: string | null;
  teaser?: string | null;
  allow_comments?: boolean; // default: true
  // IDs of uploaded image/video media
  images?: number[]; // default: []
  // IDs of uploaded files/documents (handled separately from images)
  file?: number[]; // default: []
  display_mode?: 'carousel' | 'grid'; // default: 'carousel'
  people?: string[] | null;
  tagged_users?: string[] | null;
  is_paid?: boolean;
  price?: number;
  asset?: string;
  schedule_publish?: string | null; // ISO datetime string or null
  location?: Location | null;
  poll?: {
    question: string;
    options: {
      option_text: string;
    }[];
    anonymous?: boolean;
    multiple_choice?: boolean;
    vote_change?: boolean;
    end_time?: string | null;
  };
}

export interface AddPostResponse {
  success: boolean;
  data: {
    id: string;
    display_mode: string;
    poll?: {
      id: number;
      question: string;
      options: {
        id: number;
        option_text: string;
        vote_count: number;
        percentage: number;
      }[];
      anonymous: boolean;
      multiple_choice: boolean;
      vote_change: boolean;
      end_time: string;
      status: string;
      total_votes: number;
    };
  };
}

export interface EditPostDataSend {
  caption: string;
  allow_comments: boolean;
  post_images: (
    | {
        id: number;
        image_id: number;
        post_id: number;
        images: {
          id: number;
          is_paid?: boolean;
          filter?: string | null;
          image_url?: string;
          payment_data?: {
            price?: number | null;
            asset?: string | null;
          };
        };
      }
    | {
        images: {
          id: number;
        };
      }
  )[];
  hashtags: string[];
  location: string | null;
  is_paid: boolean;
}
