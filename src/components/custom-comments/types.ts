import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import type { Dispatch, SetStateAction } from 'react';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';

export type ContentType = 'post' | 'reel' | 'story';

export interface CustomCommentsData {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  contentType: ContentType;
  contentId: number | string; // postId, reelsId, or storyId
  isSheetOpen: boolean;
  allowComments?: boolean;
  // Post-specific props
  toggleFeedComents?: (value: number, delta?: number) => void;
  // Reel-specific props
  photoReel?: string;
  toggleShareReel?: (value: string) => void;
  toggleCommentsReel?: (value: string, delta?: number) => void;
  reel?: any;
  handleFetchShareLinkToStory?: (reel: any) => void;
  // Story-specific props
  setIsSheetOpen?: (value: boolean) => void;
  customHandleClose?: () => void;
  toggleCommentStory?: () => void;
  // Common props
  onSheetClose?: () => void;
  onDismiss?: () => void;
  onSheetOpen?: () => void;
  onOpenComments?: (initialReply?: { id: number; name: string }) => void;
  initialReplyUser?: { id: number; name: string } | null;
  /** When set (e.g. from notification), expand and show this comment */
  highlightCommentId?: string;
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
  comment_id: number;
  user_id: string;
  user_photo: string | null;
  username: string;
  nickname: string;
  reply_text: string | null;
  mentions: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
  reply_media: string | null;
  created_at: string;
  likes_count: number;
  is_liked: boolean;
  is_my_comment: boolean;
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

export type CommentsSort = 'newest' | 'oldest' | 'popularity' | 'hybrid' | 'relevant';

export type CommentsState = {
  activeReplyUser: {
    id: number;
    name: string;
  } | null;
  valueComment: string;
  activeCommentMenu: CommentsItemData | null;
  isVisibleNotice: boolean;
  showCopiedModal: boolean;
  expandedComments: number[];
  visibleRepliesCount: Record<number, number>;
  isOpenFilterMenu: boolean;
  sort: CommentsSort;
  comments: {
    total_comments: number;
    comments: CommentsItemData[];
  };
  replyComments: ReplyCommentsData[];
  replyVersion: number;
  selectedUser: string | null;
  mediaFileSend: CommentMediaSendData | null;
  isEmojiPickerShowing: boolean;
  isLoadingUpload: boolean;
  activeEditComment: CommentsItemData | null;
  wrapperCommentId: number | null;
};

export type CommentPage = {
  comments?: any[];
  total_comments?: number;
};

export type UploadMutation = {
  mutateAsync: (formData: FormData) => Promise<any>;
};

export type CommentRowProps = {
  comment: CommentsItemData;
  isOptimistic: boolean;
  replies: ReplyCommentItemData[];
  visibleCount: number;
  isExpanded: boolean;
  onToggleExpand: (commentId: number) => void;
  onSetVisibleCount: (commentId: number, count: number) => void;
  onFetchReplies: (commentId: number) => void;
  onLikeComment: (commentId: number) => void;
  onReply: (commentId: number, nickname: string) => void;
  onNavigateProfile: (userId: string) => void;
  onLongPress: (comment: CommentsItemData) => void;
  onPress: () => void;
  onLikeReply: (commentId: number, replyId: number, isLiked: boolean) => void;
  onDeleteComment?: (commentId: number) => void;
  setReplyComments: Dispatch<SetStateAction<ReplyCommentsData[]>>;
  commentSheetRef?: React.RefObject<any>;
  onShowCopiedModal: () => void;
  activeCommentMenu: CommentsItemData | null;
  myCommentsBtns: MenuSheetButtonProps[];
  otherCommentsBtns: MenuSheetButtonProps[];
  onDismissSheet: () => void;
  onOpenComments?: () => void;
  replyVersion: number;
};

