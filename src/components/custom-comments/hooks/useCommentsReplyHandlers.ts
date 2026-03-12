import { useCallback, useState, startTransition } from 'react';
import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import { normalizeCommentMedia } from '../../comments/comment-utils';
import { fetchReplies, useRepliesQuery } from '../services-adapter';
import type { ContentType, ReplyCommentsData, ReplyCommentItemData } from '../types';

function mapReplyFromAPI(reply: any): ReplyCommentItemData {
  return {
    comment_id: reply.comment_id ?? reply.id,
    user_id: reply.user_id,
    user_photo: reply.user_photo ?? null,
    username: reply.username ?? reply.user_name,
    nickname: reply.nickname,
    reply_text: reply.reply_text ?? null,
    mentions: reply.mentions ?? {},
    reply_media: normalizeCommentMedia(reply.reply_media),
    created_at: reply.created_at,
    likes_count: reply.likes_count ?? 0,
    is_liked: reply.is_liked ?? false,
    is_my_comment: reply.is_my_comment ?? false
  };
}

interface UseCommentsReplyHandlersProps {
  contentType: ContentType;
  expandedComments: number[];
  replyComments: ReplyCommentsData[];
  setState: React.Dispatch<React.SetStateAction<any>>;
  setReplyCommentsState: React.Dispatch<React.SetStateAction<ReplyCommentsData[]>>;
  toggleExpandComment: (commentId: number) => void;
  updateState: (patch: any) => void;
}

export function useCommentsReplyHandlers({
  contentType,
  expandedComments,
  replyComments,
  setState,
  setReplyCommentsState,
  toggleExpandComment,
  updateState
}: UseCommentsReplyHandlersProps) {
  const [activeReplyComments, setActiveReplyComments] = useState<{
    commentId: number;
    isOpen: boolean;
  } | null>(null);

  const repliesQuery = useRepliesQuery(
    contentType,
    activeReplyComments?.commentId || 0,
    activeReplyComments?.isOpen || false
  );

  const handleFetchReplyComments = useCallback(
    async (comment_id: number) => {
      try {
        if (contentType === 'reel') {
          if (!expandedComments.includes(comment_id)) {
            startTransition(() => {
              setState((prev: any) => ({
                ...prev,
                expandedComments: [...prev.expandedComments, comment_id],
                visibleRepliesCount: {
                  ...prev.visibleRepliesCount,
                  [comment_id]: REPLY_COMMENTS_LIMIT
                }
              }));
            });
          }

          setActiveReplyComments({
            commentId: comment_id,
            isOpen: true
          });
          return;
        }

        const comment = replyComments.find(c => c.comment_id === comment_id);
        const page = comment ? comment.currentPage : 1;

        const rawReplies = await fetchReplies(contentType, comment_id, page);
        const newReplies = rawReplies.map((r: any) => mapReplyFromAPI(r));

        if (newReplies.length > 0) {
          setReplyCommentsState(prevComments => {
            const commentIndex = prevComments.findIndex(c => c.comment_id === comment_id);

            if (commentIndex !== -1) {
              const updatedComments = [...prevComments];
              if (updatedComments[commentIndex]) {
                const existingReplies = updatedComments[commentIndex].replies ?? [];
                updatedComments[commentIndex] = {
                  ...updatedComments[commentIndex],
                  replies: [
                    ...existingReplies,
                    ...newReplies.filter(
                      newReply => !existingReplies.some(reply => reply.comment_id === newReply.comment_id)
                    )
                  ],
                  currentPage: page + 1
                };
              }
              return updatedComments;
            } else {
              return [
                ...prevComments,
                {
                  comment_id: comment_id ?? 0,
                  replies: newReplies,
                  currentPage: 1
                }
              ];
            }
          });
          setState((prev: any) => ({
            ...prev,
            replyVersion: prev.replyVersion + 1
          }));
        }
      } catch (error) {
        console.error('Error fetching comments:', error);
      }
    },
    [replyComments, contentType, expandedComments, setState, setReplyCommentsState]
  );

  const handleCloseReplyComments = useCallback(
    async (comment_id: number) => {
      toggleExpandComment(comment_id);

      if (contentType === 'reel' && activeReplyComments?.commentId === comment_id) {
        setActiveReplyComments(null);
      }

      setReplyCommentsState(prevComments =>
        prevComments.filter(comment => comment.comment_id !== comment_id)
      );
      setState((prev: any) => ({
        ...prev,
        replyVersion: prev.replyVersion + 1
      }));

      updateState({ wrapperCommentId: null });
    },
    [toggleExpandComment, setReplyCommentsState, updateState, contentType, activeReplyComments]
  );

  return {
    handleFetchReplyComments,
    handleCloseReplyComments,
    activeReplyComments,
    setActiveReplyComments,
    repliesQuery
  };
}

