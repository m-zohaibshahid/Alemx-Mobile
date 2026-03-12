import { Dimensions } from 'react-native';
import { normalizeCommentMedia } from '../comments/comment-utils';
import type { CommentsState, CommentsItemData } from './comment-reels-types';

export const CONSTANTS = {
  SHEET_HEIGHT_RATIO: 0.85,
  KEYBOARD_PADDING: 20,
  ANIMATION_DURATION_IOS: 250,
  ANIMATION_DURATION_ANDROID: 200
};

export const screenHeight = Dimensions.get('window').height;
export const sheetHeight = screenHeight * CONSTANTS.SHEET_HEIGHT_RATIO;

export const createEmptyCommentsState = (): CommentsState => ({
  total_comments: 0,
  comments: []
});

export function formatSortCommentsReels(type: string) {
  switch (type) {
    case 'hybrid':
      return 'relevant';
    case 'newest':
      return 'newest';
    case 'oldest':
      return 'oldest';
    default:
      return type;
  }
}

export function mapCommentResponseToItem(comment: any): CommentsItemData {
  return {
    id: comment.comment_id,
    created_at: comment.created_at,
    comment_text: comment.comment_text,
    reply_count: comment.reply_count,
    user_id: comment.user_id,
    likes_count: comment.likes_count,
    user_photo: comment.user_photo || null,
    user_name: comment.user_name,
    nickname: comment.nickname,
    is_liked: comment.is_liked,
    comment_id: comment.comment_id,
    username: comment.username,
    comment_media: normalizeCommentMedia(comment.comment_media),
    is_my_comment: comment.is_my_comment,
    mentions: comment.mentions
  };
}

export function buildCommentsStateFromPages(pages: any[] = []): CommentsState {
  if (!Array.isArray(pages) || pages.length === 0) {
    return { total_comments: 0, comments: [] };
  }

  const allComments = pages.flatMap(page =>
    (page.comments ?? []).map(mapCommentResponseToItem)
  );

  // Remove duplicates based on comment_id (in case API returns duplicates)
  const uniqueCommentsMap = new Map<number, CommentsItemData>();
  allComments.forEach(comment => {
    if (!uniqueCommentsMap.has(comment.comment_id)) {
      uniqueCommentsMap.set(comment.comment_id, comment);
    }
  });

  const comments = Array.from(uniqueCommentsMap.values());
  const totalComments = pages[0]?.total_comments || 0;

  return { total_comments: totalComments, comments };
}

