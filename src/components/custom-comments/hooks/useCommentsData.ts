import { useEffect, useCallback, useRef } from 'react';
import { startTransition } from 'react';
import { buildCommentsStateFromPages, normalizeCommentMedia } from '../../comments/comment-utils';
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

interface UseCommentsDataProps {
  contentType: ContentType;
  isSheetOpen: boolean;
  data: any;
  replyComments: ReplyCommentsData[];
  repliesQuery: any;
  activeReplyComments: { commentId: number; isOpen: boolean } | null;
  setState: React.Dispatch<React.SetStateAction<any>>;
  setReplyCommentsState: React.Dispatch<React.SetStateAction<ReplyCommentsData[]>>;
  repliesByCommentRef: React.MutableRefObject<Map<number, ReplyCommentItemData[]>>;
  sort: string;
  refetchComments: () => void;
}

export function useCommentsData({
  contentType,
  isSheetOpen,
  data,
  replyComments,
  repliesQuery,
  activeReplyComments,
  setState,
  setReplyCommentsState,
  repliesByCommentRef,
  sort,
  refetchComments
}: UseCommentsDataProps) {
  const sortRef = useRef<string>(sort);
  const isInitialMountRef = useRef<boolean>(true);

  // Update comments from API data
  useEffect(() => {
    if (!isSheetOpen || !data?.pages) return;

    let serverComments;
    if (contentType === 'reel') {
      const allComments = data.pages.flatMap((page: any) => page.comments || []);
      const totalComments = data.pages[0]?.total_comments || 0;
      serverComments = {
        total_comments: totalComments,
        comments: allComments.map((comment: any) => ({
          id: comment.id || comment.comment_id,
          comment_id: comment.comment_id || comment.id,
          created_at: comment.created_at,
          comment_text: comment.comment_text,
          reply_count: comment.reply_count || 0,
          user_id: comment.user_id,
          likes_count: comment.likes_count || 0,
          user_photo: comment.user_photo || null,
          user_name: comment.user_name || comment.username,
          nickname: comment.nickname,
          is_liked: comment.is_liked || false,
          username: comment.username || comment.user_name,
          comment_media: normalizeCommentMedia(comment.comment_media),
          is_my_comment: comment.is_my_comment || false,
          mentions: comment.mentions || {}
        }))
      };
    } else {
      serverComments = buildCommentsStateFromPages(data.pages);
    }

    // For stories and reels, prefer server truth to avoid duplicate optimistic comments
    if (contentType === 'story' || contentType === 'reel') {
      setState((prev: any) => ({
        ...prev,
        comments: {
          total_comments: serverComments.total_comments,
          comments: serverComments.comments
        }
      }));
      return;
    }

    setState((prev: any) => {
      const optimisticComments = prev.comments.comments.filter((c: any) => {
        const isOptimistic =
          c.id?.toString().startsWith('temp-') ||
          (c as any)._optimistic ||
          (c.is_my_comment && c.created_at > new Date(Date.now() - 12000).toISOString());
        return isOptimistic;
      });

      const optimisticToServerMap = new Map<number, any>();

      optimisticComments.forEach((opt: any) => {
        const match = serverComments.comments.find((sc: any) => {
          const sameUser = sc.user_id === opt.user_id;
          const sameText = sc.comment_text === opt.comment_text;
          const recent = new Date(sc.created_at).getTime() > Date.now() - 20000;
          return sameUser && sameText && recent;
        });
        if (match) {
          optimisticToServerMap.set(opt.id, match);
        }
      });

      const updatedComments = prev.comments.comments.map((comment: any) => {
        const isOptimistic =
          comment.id?.toString().startsWith('temp-') ||
          (comment as any)._optimistic ||
          (comment.is_my_comment &&
            comment.created_at > new Date(Date.now() - 12000).toISOString());

        if (isOptimistic) {
          const matchedServerComment = optimisticToServerMap.get(comment.id);
          if (matchedServerComment) {
            return {
              ...matchedServerComment,
              id: matchedServerComment.comment_id || matchedServerComment.id,
              comment_id: matchedServerComment.comment_id || matchedServerComment.id
            };
          }
        }
        return comment;
      });

      const matchedServerCommentIds = new Set(
        Array.from(optimisticToServerMap.values()).map(sc => sc.comment_id || sc.id)
      );
      const unmatchedServerComments = serverComments.comments.filter((sc: any) => {
        const scId = sc.comment_id || sc.id;
        return (
          !matchedServerCommentIds.has(scId) &&
          !updatedComments.some((uc: any) => (uc.comment_id || uc.id) === scId)
        );
      });

      const mergedComments = [...updatedComments, ...unmatchedServerComments];

      // Final safety: de-duplicate by (comment_id || id) so posts / reels / stories
      // never show the same comment twice
      const seenIds = new Set<string>();
      const dedupedComments = mergedComments.filter((c: any) => {
        const cid = String(c.comment_id || c.id);
        if (seenIds.has(cid)) return false;
        seenIds.add(cid);
        return true;
      });

      return {
        ...prev,
        comments: {
          total_comments: serverComments.total_comments,
          comments: dedupedComments
        }
      };
    });
  }, [data?.pages, isSheetOpen, contentType, setState]);

  // Process replies query data for reels
  useEffect(() => {
    if (contentType !== 'reel' || !activeReplyComments?.commentId || !repliesQuery?.data?.pages)
      return;

    const allReplies = repliesQuery.data.pages.flatMap((page: any) =>
      (page.data || []).map((reply: any) => mapReplyFromAPI(reply))
    );

    const uniqueMap = new Map<number, ReplyCommentItemData>();
    allReplies.forEach((r: ReplyCommentItemData) => {
      if (!uniqueMap.has(r.comment_id)) {
        uniqueMap.set(r.comment_id, r);
      }
    });

    const uniqueReplies = Array.from(uniqueMap.values());

    setReplyCommentsState(prev => {
      const others = prev.filter(g => g.comment_id !== activeReplyComments.commentId);
      return [
        ...others,
        {
          comment_id: activeReplyComments.commentId,
          currentPage: repliesQuery.data.pages.length,
          replies: uniqueReplies
        }
      ];
    });

    setState((prev: any) => ({
      ...prev,
      replyVersion: prev.replyVersion + 1
    }));
  }, [repliesQuery?.data?.pages, activeReplyComments?.commentId, contentType, setState, setReplyCommentsState]);

  // Update repliesByCommentRef map
  useEffect(() => {
    if (!isSheetOpen) return;

    const map = repliesByCommentRef.current;
    map.clear();
    for (const entry of replyComments) {
      map.set(entry.comment_id, entry.replies ?? []);
    }
  }, [replyComments, isSheetOpen, repliesByCommentRef]);

  // Refetch on sort change
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      sortRef.current = sort;
      return;
    }
    if (isSheetOpen && sort !== sortRef.current) {
      sortRef.current = sort;
      refetchComments();
    }
  }, [sort, isSheetOpen, refetchComments]);
}

