import type { BottomSheetModal } from '@gorhom/bottom-sheet';

export interface CommentsData {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  reelsId: string;
  isSheetOpen: boolean;
  allowComments: boolean;
  photoReel: string;
  toggleShareReel: (value: string) => void;
  toggleCommentsReel: (value: string, delta?: number) => void;
  reel?: any;
  handleFetchShareLinkToStory?: (reel: any) => void;
  onSheetClose?: () => void;
}

export interface CommentsItemData {
  id: number;
  created_at: string;
  comment_text: string;
  reply_count: number;
  user_id: string;
  likes_count: number;
  user_photo: null | string;
  user_name: string;
  nickname: string;
  is_liked: boolean;
  comment_id: number;
  username: string;
  comment_media: string | null;
  is_my_comment: boolean;
  mentions?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
}

export interface ReplyCommentItemData {
  id: number;
  user_id: string;
  user_photo: string;
  reply_text: string;
  created_at: string;
  likes_count: number;
  user_name: string;
  nickname: string;
  is_liked: boolean;
  comment_id: number;
  username: string;
  reply_media: string;
  is_my_comment: boolean;
  mentions?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
}

export interface ReplyCommentsData {
  comment_id: number;
  currentPage: number;
  replies: ReplyCommentItemData[];
}

export interface CommentMediaSendData {
  id: string;
  uri: string;
  fileName: string;
  fileSize: number;
  type: string;
  width: number;
  height: number;
}

export type CommentsState = {
  total_comments: number;
  comments: CommentsItemData[];
};

export type CommentsSort = 'newest' | 'oldest' | 'popularity' | 'hybrid';

