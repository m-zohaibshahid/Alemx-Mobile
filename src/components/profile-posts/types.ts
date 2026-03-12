import { PostData } from 'types/services/posts';

export interface CustomError extends Error {
  response?: {
    data?: {
      error?: string;
    };
  };
}

export interface ProfilePostProps {
  item: PostData;
  refetchPosts?: () => void;
  isSave?: boolean;
  isFeed?: boolean;
  isFull?: boolean;
  handleUnPinPost?: (postId: number, section_id: number) => void;
  sectionId?: number;
  isPublic?: boolean;
  toggleFeedLike?: (value: number) => void;
  toggleFeedSavePost?: (value: number) => void;
  toggleFeedFollow?: (value: number) => void;
  toggleFeedRepost?: (value: number) => void;
  toggleFeedComents?: (value: number) => void;
  handleScrollToIndex?: (index?: number) => void;
  index?: number;
  onPostDeleted?: (postId: number) => void;
  onRemove?: () => void;
  isArchive?: boolean;
  isInView?: boolean; // Whether the post is currently visible on screen
  /** When true (e.g. from notification "replied your post"), open comment sheet on mount */
  openCommentsOnMount?: boolean;
  /** Optional comment id to scroll to / highlight when comments open (e.g. from notification) */
  highlightCommentId?: string;
  /** When true, disables interactions for preview mode (e.g. creating/editing post) */
  isPreview?: boolean;
  /** Called when user hides this author's posts (feed only). Use to remove their posts from local list immediately. */
  onAuthorHidden?: (userId: string | number) => void;
  /** Called when user marks a post as "I'm not interested" (feed only). Use to remove that post from the feed immediately. */
  onPostRemoved?: (postId: number) => void;
}

