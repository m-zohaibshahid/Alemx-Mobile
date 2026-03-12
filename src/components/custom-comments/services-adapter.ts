import useRefetchPostComments from 'services/posts/get-comments';
import useRefetchReelsComments from 'services/reels/ger-reels-comments';
import useRefetchStoryComments from 'services/stories/get-stories-comments';
import { fetchReplyComments } from 'services/posts/get-reply-comments';
import { fetchReplyStoryComments } from 'services/stories/get-reply-story-comments';
import useRefetchReelsReplyComments from 'services/reels/get-reply-reels-comments';
import {
  useCreateCommentMutation,
  useCreateReplyCommentMutation,
  useDeleteCommentMutation,
  useToggleCommentLikeMutation,
  useEditCommentMutation,
  useReportPostMutation,
  useUploadCommentImageMutation
} from 'services/posts/mutations';
import { createStoryComment } from 'services/stories/create-story-comment';
import { createReplyStoryComment } from 'services/stories/create-reply-story-comment';
import { likeStoryComment } from 'services/stories/like-story-comments';
import { unlikeStoryComment } from 'services/stories/unlike-story-comment';
import { deleteStoryComment } from 'services/stories/delete-story-comment';
import { editStoryComment } from 'services/stories/edit-story-comment';
import {
  useToggleStoryCommentLikeMutation,
  useToggleStoryReplyLikeMutation
} from 'services/stories/mutations-comments';
import { reportPost } from 'services/posts/report-post';
import { createReelsComment } from 'services/reels/create-reels-comment';
import { useCreateReplyComment } from 'services/reels/use-reply-comment';
import { likeReelsComment } from 'services/reels/like-reels-comments';
import { unlikeReelsComment } from 'services/reels/unlike-reels-comments';
import { deleteReelsComment } from 'services/reels/delete-reels-comment';
import { deletePostComment } from 'services/posts/delete-comment';
import { reportReel } from 'services/reels/report-reel';
import { reportStory } from 'services/stories/report-story';
import type { ContentType } from './types';

export function useCommentsQuery(
  contentType: ContentType,
  contentId: number | string,
  sort: string,
  isSheetOpen: boolean
) {
  if (contentType === 'post') {
    return useRefetchPostComments(contentId as number, sort, isSheetOpen);
  } else if (contentType === 'reel') {
    return useRefetchReelsComments(contentId as string, sort, isSheetOpen);
  } else {
    return useRefetchStoryComments(contentId as number, sort, isSheetOpen);
  }
}

export async function fetchReplies(
  contentType: ContentType,
  commentId: number,
  page: number
) {
  if (contentType === 'post') {
    return await fetchReplyComments(commentId, page);
  } else if (contentType === 'story') {
    return await fetchReplyStoryComments(commentId, page);
  } else {
    // For reels, we use a hook, so this won't be used directly
    // Return empty array as fallback
    return [];
  }
}

export function useRepliesQuery(
  contentType: ContentType,
  commentId: number,
  isOpen: boolean
) {
  if (contentType === 'reel') {
    return useRefetchReelsReplyComments(commentId, isOpen);
  }
  // For posts and stories, we use fetchReplies function instead
  return null;
}

export function useCreateComment(contentType: ContentType) {
  if (contentType === 'post') {
    return useCreateCommentMutation();
  }
  // For reels and stories, we'll use direct API calls
  return null;
}

export function useCreateReply(contentType: ContentType) {
  if (contentType === 'post') {
    return useCreateReplyCommentMutation();
  } else if (contentType === 'reel') {
    return useCreateReplyComment();
  }
  // For stories, we'll use direct API calls
  return null;
}

export function useDeleteComment(contentType: ContentType) {
  if (contentType === 'post') {
    return useDeleteCommentMutation();
  }
  // For reels and stories, we'll use direct API calls
  return null;
}

export function useToggleLike(contentType: ContentType) {
  if (contentType === 'post') {
    return useToggleCommentLikeMutation();
  } else if (contentType === 'story') {
    return useToggleStoryCommentLikeMutation();
  }
  // For reels, we'll use direct API calls
  return null;
}

/**
 * ✅ Hook for toggling story reply likes
 */
export function useToggleStoryReplyLike() {
  return useToggleStoryReplyLikeMutation();
}

export function useEditComment(contentType: ContentType) {
  if (contentType === 'post') {
    return useEditCommentMutation();
  }
  // For stories, we'll use direct API calls
  return null;
}

export function useReportComment(contentType: ContentType) {
  if (contentType === 'post') {
    return useReportPostMutation();
  }
  // For reels and stories, we'll use direct API calls
  return null;
}

export function useUploadImage() {
  return useUploadCommentImageMutation();
}

// Direct API call helpers for non-post content types
export async function createCommentAPI(
  contentType: ContentType,
  data: any
) {
  if (contentType === 'reel') {
    return await createReelsComment(data);
  } else if (contentType === 'story') {
    return await createStoryComment(data);
  }
  throw new Error(`Unsupported content type: ${contentType}`);
}

export async function createReplyAPI(
  contentType: ContentType,
  data: any
) {
  if (contentType === 'story') {
    return await createReplyStoryComment(data);
  }
  throw new Error(`Unsupported content type for reply: ${contentType}`);
}

export async function likeCommentAPI(
  contentType: ContentType,
  commentId: number
) {
  if (contentType === 'reel') {
    return await likeReelsComment(commentId);
  } else if (contentType === 'story') {
    return await likeStoryComment(commentId);
  }
  throw new Error(`Unsupported content type: ${contentType}`);
}

export async function unlikeCommentAPI(
  contentType: ContentType,
  commentId: number
) {
  if (contentType === 'reel') {
    return await unlikeReelsComment(commentId);
  } else if (contentType === 'story') {
    return await unlikeStoryComment(commentId);
  }
  throw new Error(`Unsupported content type: ${contentType}`);
}

export async function deleteCommentAPI(
  contentType: ContentType,
  commentId: number
) {
  if (contentType === 'reel') {
    return await deleteReelsComment(commentId);
  } else if (contentType === 'story') {
    return await deleteStoryComment(commentId);
  }
  throw new Error(`Unsupported content type: ${contentType}`);
}

export async function deleteStoryCommentAPI(commentId: number) {
  return await deleteStoryComment(commentId);
}

export async function deleteReelsCommentAPI(commentId: number) {
  return await deleteReelsComment(commentId);
}

export async function editCommentAPI(
  contentType: ContentType,
  data: any
) {
  if (contentType === 'story') {
    return await editStoryComment(data);
  }
  throw new Error(`Unsupported content type: ${contentType}`);
}

export async function reportCommentAPI(
  contentType: ContentType,
  data: any
) {
  if (contentType === 'post') {
    console.log(">>>>>>>>>>>>>>>>>>>>>>", data)
    return await reportPost(data);
  } else if (contentType === 'reel') {
    return await reportReel(data);
  } else if (contentType === 'story') {
    return await reportStory(data);
  }
  throw new Error(`Unsupported content type: ${contentType}`);
}

