import { useCallback, useRef, useEffect } from 'react';
import { likeReelsComment } from 'services/reels/like-reels-comments';
import { unlikeReelsComment } from 'services/reels/unlike-reels-comments';
import { AppState } from 'react-native';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import type { CommentsState, ReplyCommentsData } from '../comment-reels-types';

interface ToggleInfo {
  commentId: number;
  toggles: number;
  initialLikedState: boolean;
  lastTimestamp: number;
  lastAPICallState?: boolean;
  lastKnownServerState?: boolean;
}

const DEBOUNCE_TIME = 6000; // 4 seconds debounce

export const useReelsCommentLikeToggle = (
  comments: CommentsState,
  setComments: React.Dispatch<React.SetStateAction<CommentsState>>,
  replyComments: ReplyCommentsData[],
  setReplyComments: React.Dispatch<React.SetStateAction<ReplyCommentsData[]>>
) => {
  const { showError } = useAppToast();
  const pendingActionsRef = useRef<Map<number, ToggleInfo>>(new Map());
  const timersRef = useRef<Map<number, NodeJS.Timeout>>(new Map());
  const inFlightRequestsRef = useRef<Map<number, Promise<void>>>(new Map());
  const commentsRef = useRef(comments);
  const replyCommentsRef = useRef(replyComments);
  const lastKnownServerStateRef = useRef<Map<number, boolean>>(new Map());

  // Keep refs updated
  useEffect(() => {
    commentsRef.current = comments;
  }, [comments]);

  useEffect(() => {
    replyCommentsRef.current = replyComments;
  }, [replyComments]);

  // Initialize server state tracking
  useEffect(() => {
    comments.comments.forEach(comment => {
      if (!lastKnownServerStateRef.current.has(comment.id)) {
        lastKnownServerStateRef.current.set(comment.id, comment.is_liked);
      }
    });

    replyComments.forEach(replyGroup => {
      replyGroup.replies.forEach(reply => {
        if (!lastKnownServerStateRef.current.has(reply.id)) {
          lastKnownServerStateRef.current.set(reply.id, reply.is_liked);
        }
      });
    });
  }, [comments.comments, replyComments]);

  const clearPendingAction = useCallback((commentId: number) => {
    pendingActionsRef.current.delete(commentId);
    const timer = timersRef.current.get(commentId);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(commentId);
    }
    inFlightRequestsRef.current.delete(commentId);
  }, []);

  const finalizeToggle = useCallback(async (commentId: number, isReply: boolean = false, parentCommentId?: number) => {
    const info = pendingActionsRef.current.get(commentId);
    if (!info) return;

    const existingRequest = inFlightRequestsRef.current.get(commentId);
    if (existingRequest) {
      try {
        await existingRequest;
      } catch (e) {
        // Ignore errors from previous request
      }
    }

    try {
      let currentLikedState: boolean;

      if (isReply && parentCommentId !== undefined) {
        const replyGroup = replyCommentsRef.current.find(g => g.comment_id === parentCommentId);
        const reply = replyGroup?.replies.find(r => r.id === commentId);
        if (!reply) {
          clearPendingAction(commentId);
          return;
        }
        currentLikedState = reply.is_liked;
      } else {
        const comment = commentsRef.current.comments.find(c => c.id === commentId);
        if (!comment) {
          clearPendingAction(commentId);
          return;
        }
        currentLikedState = comment.is_liked;
      }

      let lastKnownServerState = lastKnownServerStateRef.current.get(commentId);
      if (lastKnownServerState === undefined) {
        lastKnownServerState = info.initialLikedState;
        lastKnownServerStateRef.current.set(commentId, lastKnownServerState);
      }

      if (lastKnownServerState === currentLikedState) {
        clearPendingAction(commentId);
        return;
      }

      if (info.lastAPICallState === currentLikedState) {
        clearPendingAction(commentId);
        return;
      }

      info.lastAPICallState = currentLikedState;

      const apiCallPromise = currentLikedState
        ? likeReelsComment(commentId)
        : unlikeReelsComment(commentId);

      inFlightRequestsRef.current.set(commentId, apiCallPromise as Promise<void>);
      await apiCallPromise;

      lastKnownServerStateRef.current.set(commentId, currentLikedState);
      clearPendingAction(commentId);
    } catch (error: any) {
      const errorStatus = error?.response?.status;

      if (errorStatus === 409) {
        // 409 Conflict - server already has correct state
        if (isReply && parentCommentId !== undefined) {
          const replyGroup = replyCommentsRef.current.find(g => g.comment_id === parentCommentId);
          const reply = replyGroup?.replies.find(r => r.id === commentId);
          if (reply) {
            lastKnownServerStateRef.current.set(commentId, reply.is_liked);
          }
        } else {
          const comment = commentsRef.current.comments.find(c => c.id === commentId);
          if (comment) {
            lastKnownServerStateRef.current.set(commentId, comment.is_liked);
          }
        }
        clearPendingAction(commentId);
        return;
      }

      if (errorStatus === 404) {
        clearPendingAction(commentId);
        return;
      }

      console.error('Error finalizing toggle for comment:', commentId, error);

      // Rollback on error
      const info = pendingActionsRef.current.get(commentId);
      if (info) {
        if (isReply && parentCommentId !== undefined) {
          setReplyComments(prevReplies => {
            return prevReplies.map(replyGroup => {
              if (replyGroup.comment_id === parentCommentId) {
                return {
                  ...replyGroup,
                  replies: replyGroup.replies.map(reply => {
                    if (reply.id === commentId) {
                      return {
                        ...reply,
                        is_liked: info.initialLikedState,
                        likes_count: info.initialLikedState
                          ? (reply.likes_count > 0 ? reply.likes_count : 1)
                          : Math.max(0, reply.likes_count - 1)
                      };
                    }
                    return reply;
                  })
                };
              }
              return replyGroup;
            });
          });
        } else {
          setComments(prevComments => {
            return {
              ...prevComments,
              comments: prevComments.comments.map(c => {
                if (c.id === commentId) {
                  return {
                    ...c,
                    is_liked: info.initialLikedState,
                    likes_count: info.initialLikedState
                      ? (c.likes_count > 0 ? c.likes_count : 1)
                      : Math.max(0, c.likes_count - 1)
                  };
                }
                return c;
              })
            };
          });
        }
        showError('Failed to update like');
      }
      clearPendingAction(commentId);
    }
  }, [clearPendingAction, setComments, setReplyComments]);

  const toggleCommentLike = useCallback((commentId: number) => {
    const comment = commentsRef.current.comments.find(c => c.id === commentId);
    if (!comment) return;

    const currentLiked = comment.is_liked;
    const newLikedState = !currentLiked;

    if (!lastKnownServerStateRef.current.has(commentId)) {
      lastKnownServerStateRef.current.set(commentId, currentLiked);
    }

    const existingTimer = timersRef.current.get(commentId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(commentId);
    }

    // Instant UI update
    setComments(prevComments => {
      return {
        ...prevComments,
        comments: prevComments.comments.map(c => {
          if (c.id === commentId) {
            return {
              ...c,
              is_liked: newLikedState,
              likes_count: newLikedState
                ? c.likes_count + 1
                : Math.max(0, c.likes_count - 1)
            };
          }
          return c;
        })
      };
    });

    const existing = pendingActionsRef.current.get(commentId);
    const newToggles = existing ? existing.toggles + 1 : 1;
    const initialLikedState = existing?.initialLikedState ?? currentLiked;

    const toggleInfo: ToggleInfo = {
      commentId,
      toggles: newToggles,
      initialLikedState,
      lastTimestamp: Date.now()
    };

    pendingActionsRef.current.set(commentId, toggleInfo);

    const timer = setTimeout(() => {
      finalizeToggle(commentId, false);
    }, DEBOUNCE_TIME);

    timersRef.current.set(commentId, timer);
  }, [finalizeToggle, setComments]);

  const toggleReplyLike = useCallback((replyId: number, parentCommentId: number) => {
    // Validate replyId
    if (!replyId || typeof replyId !== 'number' || isNaN(replyId)) {
      console.error('Invalid reply ID for like:', replyId);
      return;
    }

    if (replyId > 1000000000) {
      console.warn('Attempting to like reply with temp ID, waiting for server response...');
      return;
    }

    const replyGroup = replyCommentsRef.current.find(g => g.comment_id === parentCommentId);
    const reply = replyGroup?.replies.find(r => r.id === replyId);
    if (!reply) return;

    const currentLiked = reply.is_liked;
    const newLikedState = !currentLiked;

    if (!lastKnownServerStateRef.current.has(replyId)) {
      lastKnownServerStateRef.current.set(replyId, currentLiked);
    }

    const existingTimer = timersRef.current.get(replyId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(replyId);
    }

    // Instant UI update
    setReplyComments(prevReplies => {
      return prevReplies.map(replyGroup => {
        if (replyGroup.comment_id === parentCommentId) {
          return {
            ...replyGroup,
            replies: replyGroup.replies.map(r => {
              if (r.id === replyId) {
                return {
                  ...r,
                  is_liked: newLikedState,
                  likes_count: newLikedState
                    ? r.likes_count + 1
                    : Math.max(0, r.likes_count - 1)
                };
              }
              return r;
            })
          };
        }
        return replyGroup;
      });
    });

    const existing = pendingActionsRef.current.get(replyId);
    const newToggles = existing ? existing.toggles + 1 : 1;
    const initialLikedState = existing?.initialLikedState ?? currentLiked;

    const toggleInfo: ToggleInfo = {
      commentId: replyId,
      toggles: newToggles,
      initialLikedState,
      lastTimestamp: Date.now()
    };

    pendingActionsRef.current.set(replyId, toggleInfo);

    const timer = setTimeout(() => {
      finalizeToggle(replyId, true, parentCommentId);
    }, DEBOUNCE_TIME);

    timersRef.current.set(replyId, timer);
  }, [finalizeToggle, setReplyComments]);

  // Process pending actions when app comes to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        const now = Date.now();
        pendingActionsRef.current.forEach((info, commentId) => {
          if (now - info.lastTimestamp >= DEBOUNCE_TIME) {
            // Try to determine if it's a reply or comment
            const isReply = replyCommentsRef.current.some(g =>
              g.replies.some(r => r.id === commentId)
            );
            if (isReply) {
              const replyGroup = replyCommentsRef.current.find(g =>
                g.replies.some(r => r.id === commentId)
              );
              if (replyGroup) {
                finalizeToggle(commentId, true, replyGroup.comment_id);
              }
            } else {
              finalizeToggle(commentId, false);
            }
          }
        });
      }
    });

    return () => {
      subscription.remove();
    };
  }, [finalizeToggle]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach(timer => clearTimeout(timer));
      timersRef.current.clear();
      pendingActionsRef.current.clear();
    };
  }, []);

  return {
    toggleCommentLike,
    toggleReplyLike
  };
};

