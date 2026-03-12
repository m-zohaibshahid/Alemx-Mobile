import { useCallback } from 'react';
import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';
import { deletePostComment } from 'services/posts/delete-comment';
import { likeReelsComment } from 'services/reels/like-reels-comments';
import { unlikeReelsComment } from 'services/reels/unlike-reels-comments';
import { createReelsComment } from 'services/reels/create-reels-comment';
import { useCreateReplyComment } from 'services/reels/use-reply-comment';
import type { 
  CommentsItemData, 
  ReplyCommentItemData, 
  ReplyCommentsData,
  CommentsState 
} from './comment-reels-types';

export function useCommentReelsHandlers(
  reelsId: string,
  user: any,
  setComments: React.Dispatch<React.SetStateAction<CommentsState>>,
  setReplyComments: React.Dispatch<React.SetStateAction<ReplyCommentsData[]>>,
  setValueComment: React.Dispatch<React.SetStateAction<string>>,
  setActiveReplyUser: React.Dispatch<React.SetStateAction<{ id: number; name: string } | null>>,
  toggleCommentsReel?: (value: string, delta?: number) => void,
  createReplyMutation?: ReturnType<typeof useCreateReplyComment>
) {
  const { showSuccess, showError } = useAppToast();
  const handleCreateComment = useCallback(async (commentContent: string) => {
    const tempId = Date.now();

    // Optimistically add comment immediately
    setComments(prevComments => {
      const newCommentData: CommentsItemData = {
        id: tempId as any,
        created_at: new Date().toISOString(),
        comment_text: commentContent,
        reply_count: 0,
        user_id: user?.user_id || '',
        likes_count: 0,
        user_photo: user?.profile_photo || null,
        user_name: user?.username || '',
        nickname: user?.nickname || '',
        is_liked: false,
        comment_id: tempId as any,
        username: user?.username || '',
        comment_media: null,
        is_my_comment: true,
        mentions: {}
      };

      return {
        total_comments: prevComments.total_comments + 1,
        comments: [newCommentData, ...prevComments.comments]
      };
    });

    setValueComment('');
    toggleCommentsReel && toggleCommentsReel(reelsId, 1);

    // Call API in background
    (async () => {
      try {
        const data: {
          reel_id: number;
          content: string;
        } = {
          reel_id: reelsId as any,
          content: commentContent
        };

        const newComment = await createReelsComment(data);

        setComments(prevComments => ({
          ...prevComments,
          comments: prevComments.comments.map(c =>
            c.id === tempId
              ? { ...c, id: newComment.id, comment_id: newComment.id }
              : c
          )
        }));
      } catch (e) {
        console.error('Error create comment: ' + e);
        setComments(prevComments => ({
          total_comments: Math.max(prevComments.total_comments - 1, 0),
          comments: prevComments.comments.filter(c => c.id !== tempId)
        }));
        toggleCommentsReel && toggleCommentsReel(reelsId, -1);
        showError('Failed to post comment. Please try again.');
      }
    })();
  }, [reelsId, user, setComments, setValueComment, toggleCommentsReel]);

  const handleCreateReplyComment = useCallback(async (
    replyContent: string,
    replyUserId: number
  ) => {
    if (!createReplyMutation) return;

    const tempReplyId = Date.now();

    // Optimistically update reply count
    setComments(prevComments => ({
      ...prevComments,
      comments: prevComments.comments.map(comment => {
        if (comment.id === replyUserId) {
          return {
            ...comment,
            reply_count: comment.reply_count + 1
          };
        }
        return comment;
      })
    }));

    // Optimistically add reply
    setReplyComments(prevReplies => {
      const existingReplyGroup = prevReplies.find(
        group => group.comment_id === replyUserId
      );

      const newReply: ReplyCommentItemData = {
        id: tempReplyId,
        user_id: user?.user_id || '',
        user_photo: user?.profile_photo || '',
        reply_text: replyContent,
        created_at: new Date().toISOString(),
        likes_count: 0,
        user_name: user?.username || '',
        nickname: user?.nickname || '',
        is_liked: false,
        comment_id: replyUserId,
        username: user?.username || '',
        reply_media: '',
        is_my_comment: true,
        mentions: {}
      };

      if (existingReplyGroup) {
        return prevReplies.map(group =>
          group.comment_id === replyUserId
            ? { ...group, replies: [newReply, ...group.replies] }
            : group
        );
      } else {
        return [
          ...prevReplies,
          {
            comment_id: replyUserId,
            currentPage: 1,
            replies: [newReply]
          }
        ];
      }
    });

    setValueComment('');
    setActiveReplyUser(null);
    toggleCommentsReel && toggleCommentsReel(reelsId);

    // Call API in background
    (async () => {
      try {
        const replyData: {
          reel_id: string;
          comment_id: number;
          content?: string;
        } = {
          reel_id: reelsId,
          comment_id: replyUserId,
          content: replyContent || undefined
        };

        const response = await createReplyMutation.mutateAsync(replyData);

        setReplyComments(prevReplies =>
          prevReplies.map(group =>
            group.comment_id === replyUserId
              ? {
                  ...group,
                  replies: group.replies.map(reply =>
                    reply.id === tempReplyId
                      ? { ...reply, id: response.id || reply.id }
                      : reply
                  )
                }
              : group
          )
        );
      } catch (e) {
        console.error('Error create reply comment: ' + e);
        setComments(prevComments => ({
          ...prevComments,
          comments: prevComments.comments.map(comment => {
            if (comment.id === replyUserId) {
              return {
                ...comment,
                reply_count: Math.max(comment.reply_count - 1, 0)
              };
            }
            return comment;
          })
        }));
        setReplyComments(prevReplies =>
          prevReplies.map(group =>
            group.comment_id === replyUserId
              ? {
                  ...group,
                  replies: group.replies.filter(reply => reply.id !== tempReplyId)
                }
              : group
          )
        );
        showError('Failed to post reply. Please try again.');
      }
    })();
  }, [reelsId, user, setComments, setReplyComments, setValueComment, setActiveReplyUser, toggleCommentsReel, createReplyMutation]);

  const handleLikeCommentsToggle = useCallback(async (id: number) => {
    let wasLiked = false;

    setComments(prevComments => {
      const target = prevComments.comments.find(c => c.id === id);
      if (!target) return prevComments;
      wasLiked = target.is_liked;

      return {
        ...prevComments,
        comments: prevComments.comments.map(c =>
          c.id === id
            ? {
                ...c,
                is_liked: !wasLiked,
                likes_count: wasLiked ? c.likes_count - 1 : c.likes_count + 1
              }
            : c
        )
      };
    });

    try {
      if (wasLiked) {
        await unlikeReelsComment(id);
      } else {
        await likeReelsComment(id);
      }
    } catch (e) {
      console.error('Error toggling like: ' + e);
      setComments(prevComments => ({
        ...prevComments,
        comments: prevComments.comments.map(c =>
          c.id === id
            ? {
                ...c,
                is_liked: wasLiked,
                likes_count: wasLiked
                  ? c.likes_count + 1
                  : Math.max(c.likes_count - 1, 0)
              }
            : c
        )
      }));
      showError('Failed to update like');
    }
  }, []);

  const handleLikeReplyToggle = useCallback(async (replyId: number, commentId: number) => {
    // Validate replyId - must be a valid number (temp IDs from Date.now() are > 1000000000000)
    // Real IDs from API are typically smaller numbers
    if (!replyId || typeof replyId !== 'number' || isNaN(replyId)) {
      console.error('Invalid reply ID for like:', replyId);
      showError('Invalid reply ID');
      return;
    }
    
    // Check if it's a temp ID (timestamp-based IDs are very large)
    // Real comment/reply IDs are typically < 1000000000
    if (replyId > 1000000000) {
      console.warn('Attempting to like reply with temp ID, waiting for server response...');
      showError('Please wait for reply to be saved');
      return;
    }

    let wasLiked = false;

    setReplyComments(prevReplies => {
      return prevReplies.map(replyGroup => {
        if (replyGroup.comment_id === commentId) {
          return {
            ...replyGroup,
            replies: replyGroup.replies.map(reply => {
              if (reply.id === replyId) {
                wasLiked = reply.is_liked;
                return {
                  ...reply,
                  is_liked: !wasLiked,
                  likes_count: wasLiked ? reply.likes_count - 1 : reply.likes_count + 1
                };
              }
              return reply;
            })
          };
        }
        return replyGroup;
      });
    });

    try {
      if (wasLiked) {
        await unlikeReelsComment(replyId);
      } else {
        await likeReelsComment(replyId);
      }
    } catch (e) {
      console.error('Error toggling reply like: ' + e);
      setReplyComments(prevReplies => {
        return prevReplies.map(replyGroup => {
          if (replyGroup.comment_id === commentId) {
            return {
              ...replyGroup,
              replies: replyGroup.replies.map(reply => {
                if (reply.id === replyId) {
                  return {
                    ...reply,
                    is_liked: wasLiked,
                    likes_count: wasLiked
                      ? reply.likes_count + 1
                      : Math.max(reply.likes_count - 1, 0)
                  };
                }
                return reply;
              })
            };
          }
          return replyGroup;
        });
      });
      showError('Failed to update like');
    }
  }, []);

  const handleDeleteComment = useCallback(async (commentId: number) => {
    try {
      await deletePostComment(commentId);

      setComments(prevComments => ({
        total_comments: Math.max(prevComments.total_comments - 1, 0),
        comments: prevComments.comments.filter(
          comment => comment.id !== commentId
        )
      }));

      toggleCommentsReel && toggleCommentsReel(reelsId, -1);
    } catch (e) {
      console.error('Error delete comment: ' + e);
      showError('Failed to delete comment');
    }
  }, [reelsId, setComments, toggleCommentsReel]);

  const handleSendReport = useCallback(async (
    reason: string,
    commentId: number
  ) => {
    if (reason && commentId) {
      try {
        const data = {
          content_type: 'REEL_COMMENT',
          content_id: commentId,
          report: reason,
          report_category: 'SPAM'
        };

        const { reportReel } = await import('services/reels/report-reel');
        await reportReel(data);

        showSuccess('Report successfully sent');
      } catch (e) {
        showError('Report Failed');
      }
    }
  }, []);

  return {
    handleCreateComment,
    handleCreateReplyComment,
    handleLikeCommentsToggle,
    handleLikeReplyToggle,
    handleDeleteComment,
    handleSendReport
  };
}

