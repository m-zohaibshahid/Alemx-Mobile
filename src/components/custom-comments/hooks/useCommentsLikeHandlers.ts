import { useCallback, useRef } from 'react';
import { debounce } from 'lib/utils/debounce';
import type { ContentType, CommentsItemData, ReplyCommentItemData, ReplyCommentsData } from '../types';
import {
  likeCommentAPI,
  unlikeCommentAPI
} from '../services-adapter';

interface UseCommentsLikeHandlersProps {
  contentType: ContentType;
  comments: CommentsItemData[];
  setState: React.Dispatch<React.SetStateAction<any>>;
  setReplyCommentsState: React.Dispatch<React.SetStateAction<ReplyCommentsData[]>>;
  toggleCommentLikeMutation: any;
  toggleStoryReplyLikeMutation: any | null;
  commentClickCountsRef: React.MutableRefObject<Map<number, number>>;
  commentInitialStateRef: React.MutableRefObject<Map<number, boolean>>;
  replyClickCountsRef: React.MutableRefObject<Map<number, number>>;
  replyInitialStateRef: React.MutableRefObject<Map<number, boolean>>;
}

export function useCommentsLikeHandlers({
  contentType,
  comments,
  setState,
  setReplyCommentsState,
  toggleCommentLikeMutation,
  toggleStoryReplyLikeMutation,
  commentClickCountsRef,
  commentInitialStateRef,
  replyClickCountsRef,
  replyInitialStateRef
}: UseCommentsLikeHandlersProps) {
  // Debounced API call for reply likes
  const debouncedReplyLikeAPI = useRef(
    debounce(async (replyId: number) => {
      const clickCount = replyClickCountsRef.current.get(replyId) || 0;
      const initialLiked = replyInitialStateRef.current.get(replyId) ?? false;
      const finalLiked = initialLiked ? clickCount >= 0 : clickCount > 0;
      const netChange = clickCount;

      if (netChange === 0) {
        replyClickCountsRef.current.delete(replyId);
        replyInitialStateRef.current.delete(replyId);
        return;
      }

      try {
        if (contentType === 'post' && toggleCommentLikeMutation) {
          if (finalLiked !== initialLiked) {
            toggleCommentLikeMutation.mutate(replyId, initialLiked);
          }
        } else if (contentType === 'story' && toggleStoryReplyLikeMutation) {
          if (finalLiked !== initialLiked) {
            toggleStoryReplyLikeMutation.mutate(replyId, initialLiked);
          }
        } else if (contentType === 'reel') {
          const absChange = Math.abs(netChange);
          const shouldLike = netChange > 0;
          for (let i = 0; i < absChange; i++) {
            if (shouldLike) {
              await likeCommentAPI(contentType, replyId);
            } else {
              await unlikeCommentAPI(contentType, replyId);
            }
          }
        }

        replyClickCountsRef.current.delete(replyId);
        replyInitialStateRef.current.delete(replyId);
      } catch (error) {
        console.error(`❌ Reply ${replyId} - API call failed:`, error);
        setReplyCommentsState(prevComments =>
          prevComments.map(comment => ({
            ...comment,
            replies: comment.replies.map(reply => {
              if (reply.comment_id === replyId) {
                return {
                  ...reply,
                  is_liked: initialLiked,
                  likes_count: initialLiked
                    ? reply.likes_count + netChange
                    : Math.max(reply.likes_count - netChange, 0)
                };
              }
              return reply;
            })
          }))
        );
        replyClickCountsRef.current.delete(replyId);
        replyInitialStateRef.current.delete(replyId);
      }
    }, 5000)
  ).current;

  const handleLikeReplyCommentsToggle = useCallback(
    (id: number, is_liked: boolean) => {
      setReplyCommentsState(prevReplyComments => {
        if (!replyInitialStateRef.current.has(id)) {
          let foundReply: ReplyCommentItemData | null = null;
          for (const replyGroup of prevReplyComments) {
            foundReply = replyGroup.replies.find(r => r.comment_id === id) || null;
            if (foundReply) break;
          }
          if (foundReply) {
            replyInitialStateRef.current.set(id, foundReply.is_liked);
            replyClickCountsRef.current.set(id, 0);
          }
        }
        return prevReplyComments;
      });

      const currentCount = replyClickCountsRef.current.get(id) || 0;
      const clickDelta = is_liked ? -1 : +1;
      const newCount = currentCount + clickDelta;
      replyClickCountsRef.current.set(id, newCount);

      const initialLiked = replyInitialStateRef.current.get(id) ?? is_liked;
      const visualLiked = initialLiked ? newCount >= 0 : newCount > 0;

      setReplyCommentsState(prevComments =>
        prevComments.map(comment => ({
          ...comment,
          replies: comment.replies.map(reply => {
            if (reply.comment_id === id) {
              const currentLikes = reply.likes_count ?? 0;
              const likesDelta = visualLiked !== reply.is_liked ? (visualLiked ? 1 : -1) : 0;
              return {
                ...reply,
                is_liked: visualLiked,
                likes_count: Math.max(currentLikes + likesDelta, 0)
              };
            }
            return reply;
          })
        }))
      );

      setState((prev: any) => ({
        ...prev,
        replyVersion: prev.replyVersion + 1
      }));

      debouncedReplyLikeAPI(id);
    },
    [setReplyCommentsState, debouncedReplyLikeAPI, setState]
  );

  // Debounced API call for comment likes
  const debouncedCommentLikeAPI = useRef(
    debounce(async (commentId: number) => {
      const clickCount = commentClickCountsRef.current.get(commentId) || 0;
      const initialLiked = commentInitialStateRef.current.get(commentId) ?? false;
      const finalLiked = initialLiked ? clickCount >= 0 : clickCount > 0;
      const netChange = clickCount;

      if (netChange === 0) {
        commentClickCountsRef.current.delete(commentId);
        commentInitialStateRef.current.delete(commentId);
        return;
      }

      try {
        if (contentType === 'post' && toggleCommentLikeMutation) {
          if (finalLiked !== initialLiked) {
            toggleCommentLikeMutation.mutate(commentId, initialLiked);
          }
        } else if (contentType === 'story' && toggleCommentLikeMutation) {
          if (finalLiked !== initialLiked) {
            toggleCommentLikeMutation.mutate(commentId, initialLiked);
          }
        } else if (contentType === 'reel') {
          const absChange = Math.abs(netChange);
          const shouldLike = netChange > 0;
          for (let i = 0; i < absChange; i++) {
            if (shouldLike) {
              await likeCommentAPI(contentType, commentId);
            } else {
              await unlikeCommentAPI(contentType, commentId);
            }
          }
        }

        commentClickCountsRef.current.delete(commentId);
        commentInitialStateRef.current.delete(commentId);
      } catch (error) {
        console.error(`❌ Comment ${commentId} - API call failed:`, error);
        setState((prev: any) => ({
          ...prev,
          comments: {
            ...prev.comments,
            comments: prev.comments.comments.map((comment: CommentsItemData) => {
              if (comment.id === commentId) {
                const initialLikes = comment.likes_count ?? 0;
                return {
                  ...comment,
                  is_liked: initialLiked,
                  likes_count: initialLiked
                    ? initialLikes + netChange
                    : Math.max(initialLikes - netChange, 0)
                };
              }
              return comment;
            })
          }
        }));
        commentClickCountsRef.current.delete(commentId);
        commentInitialStateRef.current.delete(commentId);
      }
    }, 5000)
  ).current;

  const handleLikeCommentsToggle = useCallback(
    (id: number) => {
      const comment = comments.find(c => c.id === id);
      if (!comment) return;

      if (!commentInitialStateRef.current.has(id)) {
        commentInitialStateRef.current.set(id, comment.is_liked);
        commentClickCountsRef.current.set(id, 0);
      }

      const currentCount = commentClickCountsRef.current.get(id) || 0;
      const clickDelta = comment.is_liked ? -1 : +1;
      const newCount = currentCount + clickDelta;
      commentClickCountsRef.current.set(id, newCount);

      const initialLiked = commentInitialStateRef.current.get(id) ?? comment.is_liked;
      const visualLiked = initialLiked ? newCount >= 0 : newCount > 0;

      setState((prev: any) => ({
        ...prev,
        comments: {
          ...prev.comments,
          comments: prev.comments.comments.map((c: CommentsItemData) => {
            if (c.id === id) {
              const currentLikes = c.likes_count ?? 0;
              const likesDelta = visualLiked !== c.is_liked ? (visualLiked ? 1 : -1) : 0;
              return {
                ...c,
                is_liked: visualLiked,
                likes_count: Math.max(currentLikes + likesDelta, 0)
              };
            }
            return c;
          })
        }
      }));

      debouncedCommentLikeAPI(id);
    },
    [comments, contentType, debouncedCommentLikeAPI, setState]
  );

  return {
    handleLikeCommentsToggle,
    handleLikeReplyCommentsToggle
  };
}

