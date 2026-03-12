import React, { useCallback, useMemo, memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import UserAvatar from 'components/avatar/user';
import CommentTagText from 'components/CommentTagText';
import ReplyItem from './reply-item';
import type { CommentRowProps } from './comment-types';
import { normalizeCommentMedia, getCommentMediaType } from './comment-utils';
import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import { timeAgo } from 'lib/utils/date';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import PlayIcon from 'assets/svgs/play.svg';
import DocumentIcon from 'assets/svgs/document.svg';

const formatFileSize = (bytes?: number) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const CommentRow = memo(({
  comment,
  isOptimistic,
  replies,
  visibleCount,
  isExpanded,
  onToggleExpand,
  onSetVisibleCount,
  onFetchReplies,
  onLikeComment,
  onReply,
  onNavigateProfile,
  onLongPress,
  onPress,
  onLikeReply,
  onDeleteComment,
  setReplyComments,
  commentSheetRef,
  onShowCopiedModal,
  activeCommentMenu,
  myCommentsBtns,
  otherCommentsBtns,
  onDismissSheet,
  replyVersion,
  onOpenReportSheet,
  onOpenComments,
  isStory,
  isReels,
  contentId,
  onCommentMediaPress
}: CommentRowProps) => {
  const commentTime = useMemo(() => timeAgo(comment.created_at), [comment.created_at]);
  const mediaUrl = useMemo(
    () => normalizeCommentMedia(comment.comment_media),
    [comment.comment_media]
  );
  const mediaType = useMemo(
    () => (mediaUrl ? getCommentMediaType(mediaUrl) : null),
    [mediaUrl]
  );
  const isVideoMedia = mediaType === 'video';
  const isDocumentMedia = mediaType === 'document';
  const displayedReplies = useMemo(
    () => replies.slice(0, visibleCount),
    [replies, visibleCount]
  );
  const totalLoadedReplies = replies.length;
  const visibleRepliesLimit = Math.min(visibleCount, totalLoadedReplies);
  const totalExpectedReplies = Math.max(comment.reply_count ?? 0, totalLoadedReplies);
  const shouldShowMoreReplies = !isExpanded && totalExpectedReplies > visibleRepliesLimit;

  const handleProfilePress = useCallback(() => {
    onNavigateProfile(comment.user_id);
  }, [comment.user_id, onNavigateProfile]);

  const handleLikePress = useCallback(() => {
    onLikeComment(comment.id);
  }, [comment.id, onLikeComment]);

  const handleReplyPress = useCallback(() => {
    onReply(comment.id, comment.nickname);
  }, [comment.id, comment.nickname, onReply]);

  // Memoize handlers for CommentTagText to prevent inline function recreation
  const handleCommentLike = useCallback(() => {
    onLikeComment(comment.id);
  }, [comment.id, onLikeComment]);

  const handleCommentReply = useCallback(() => {
    onReply(comment.id, comment.nickname);
  }, [comment.id, comment.nickname, onReply]);

  const handleCommentDelete = useCallback(async () => {
    if (onDeleteComment) {
      await onDeleteComment(comment.id);
    }
  }, [onDeleteComment, comment.id]);

  // Memoize handleLikeReply to prevent inline function recreation
  const handleLikeReply = useCallback((replyId: number, isLiked: boolean) => {
    onLikeReply(comment.id, replyId, isLiked);
  }, [comment.id, onLikeReply]);

  const handleLongPressComment = useCallback(() => {
    onLongPress(comment);
  }, [comment, onLongPress]);

  const handleShowReplies = useCallback(() => {
    onToggleExpand(comment.id);
    onSetVisibleCount(comment.id, REPLY_COMMENTS_LIMIT);
    onFetchReplies(comment.id);
  }, [comment.id, onFetchReplies, onSetVisibleCount, onToggleExpand]);

  const handleMediaPress = useCallback(() => {
    if (mediaUrl && onCommentMediaPress) {
      onCommentMediaPress(mediaUrl, getCommentMediaType(mediaUrl));
    }
  }, [mediaUrl, onCommentMediaPress]);

  return (
    <View className={`mb-6 ${isOptimistic ? 'opacity-70' : ''}`}>
      <View className='flex-row items-start relative'>
        <TouchableOpacity onPress={handleProfilePress}>
          <UserAvatar
            category={'GRAY'}
            className='w-9 h-9'
            source={{
              uri: Array.isArray(comment?.user_photo)
                ? comment.user_photo?.[0] || undefined
                : (comment?.user_photo as string)
            }}
          />
        </TouchableOpacity>
        <View className='flex-1 ml-3'>
          <TouchableOpacity
            activeOpacity={1}
            onLongPress={handleLongPressComment}
            onPress={onPress}
            delayLongPress={10}>
            <View className='flex-row items-center flex-wrap'>
              <TouchableOpacity onPress={handleProfilePress}>
                <Text className='font-inter text-[14px] font-normal leading-[20.3px] text-lm-primary'>
                  {comment.nickname}
                </Text>
              </TouchableOpacity>
              {comment?.is_my_comment && (
                <View className='ml-2 bg-gray-2 px-2 py-0.5 rounded'>
                  <Text className='font-inter text-xs font-normal text-gray-5'>
                    Author
                  </Text>
                </View>
              )}
            </View>
            {comment.comment_text && !comment.comment_text.startsWith('stck/') && (
              <CommentTagText
                item={comment}
                handleRedirectToProfileUser={onNavigateProfile}
                onLike={handleCommentLike}
                onReply={handleCommentReply}
                onDelete={handleCommentDelete}
                onDismissSheet={onDismissSheet}
                commentSheetRef={commentSheetRef}
                onShowCopiedModal={onShowCopiedModal}
                onOpenReportSheet={onOpenReportSheet}
                onOpenComments={onOpenComments}
                isStory={isStory}
                isReels={isReels}
                contentId={contentId}
              />
            )}
            {mediaUrl ? (
              <View className="mt-3">
                {/* Photo/Video: only thumbnail. Document: only file metadata box. */}
                {!isDocumentMedia && (
                  <TouchableOpacity
                    activeOpacity={1}
                    onPress={handleMediaPress}
                    disabled={!onCommentMediaPress}
                    className="rounded-xl overflow-hidden self-start border border-white/10 shadow-md bg-gray-900">
                    <View className="relative" style={{ width: 130, height: 160 }}>
                      {isVideoMedia ? (
                        <Video
                          source={{ uri: mediaUrl }}
                          style={{ width: 130, height: 160, borderRadius: 12 }}
                          resizeMode="cover"
                          paused
                          muted
                          repeat={false}
                        />
                      ) : (
                        <FastImage
                          style={{ width: 130, height: 160, borderRadius: 12 }}
                          source={{
                            uri: mediaUrl,
                            priority: FastImage.priority.normal
                          }}
                          resizeMode={FastImage.resizeMode.cover}
                        />
                      )}
                      {isVideoMedia && (
                        <View className="absolute inset-0 items-center justify-center bg-black/5">
                          <View className="bg-black/40 p-1.5 rounded-full backdrop-blur-md">
                             <PlayIcon width={18} height={18} color="white" />
                          </View>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                )}

                {isDocumentMedia && (
                  <TouchableOpacity
                    activeOpacity={1}
                    onPress={handleMediaPress}
                    disabled={!onCommentMediaPress}
                    className="flex-row items-center bg-[#1F2028] border border-white/5 p-2.5 rounded-2xl self-start min-w-[180px]">
                    <View className="bg-[#2B2C34] p-2 rounded-xl mr-3 items-center justify-center">
                      <DocumentIcon width={18} height={18} color="#94A3B8" />
                    </View>
                    <View className="flex-1 pr-2">
                      <Text className="text-white text-[13px] font-medium" numberOfLines={1}>
                        {mediaUrl.split('/').pop()?.split('?')?.[0] || 'Media File'}
                      </Text>
                      <Text className="text-gray-5 text-[11px] uppercase mt-0.5">
                        {mediaUrl.split('.').pop()?.split('?')?.[0] || 'FILE'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>
            ) : null}
            <View className='flex-row items-center justify-between mt-1'>
              <View className='flex-row items-center'>
                <Text className='font-inter text-xs font-normal text-gray-5'>
                  {commentTime}
                </Text>
                <TouchableOpacity className='ml-4' onPress={handleReplyPress}>
                  <Text className='font-inter text-[13px] font-normal leading-[18.2px] text-gray-100'>
                    Reply
                  </Text>
                </TouchableOpacity>
              </View>
              <View>
                <TouchableOpacity
                  className='ml-4 flex-row items-center'
                  onPress={handleLikePress}>
                  {comment?.is_liked ? (
                    <HeartFullIcon width={14} height={14} />
                  ) : (
                    <HeartIcon width={14} height={14} />
                  )}
                  <Text className='font-inter text-xs font-normal text-gray-5 ml-1'>
                    {comment?.likes_count}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
          {displayedReplies.map((reply, index) => (
            <ReplyItem
              key={reply.comment_id || `${comment.id}-${index}`}
              reply={reply}
              handleLikeReplyCommentsToggle={handleLikeReply}
              handleRedirectToProfileUser={onNavigateProfile}
              handleOnLongPress={onLongPress}
              handleOnPress={onPress}
              activeCommentMenu={activeCommentMenu}
              setReplyComments={setReplyComments}
              commentId={comment.id}
              myCommentsBtns={myCommentsBtns}
              otherCommentsBtns={otherCommentsBtns}
              handleReply={onReply}
              onReplyMediaPress={onCommentMediaPress}
            />
          ))}
          {shouldShowMoreReplies && (
            <TouchableOpacity className='mt-2' onPress={handleShowReplies}>
              <Text className='text-gray-5 font-inter text-sm font-normal'>
                Show all replies
              </Text>
            </TouchableOpacity>
          )}
        </View>
        {/* <PopupButtons
          isOpen={activeCommentMenu?.id === comment.id}
          st='top-[15px] right-[110px] w-[122px] h-auto z-10'
          data={comment?.is_my_comment ? myCommentsBtns : otherCommentsBtns}
          styles={{ rowGap: 8 }}
        /> */}
      </View>
    </View>
  );
}, (prev, next) => {
  return (
    prev.comment === next.comment &&
    prev.isOptimistic === next.isOptimistic &&
    prev.visibleCount === next.visibleCount &&
    prev.isExpanded === next.isExpanded &&
    prev.replies === next.replies &&
    prev.activeCommentMenu?.id === next.activeCommentMenu?.id &&
    prev.myCommentsBtns === next.myCommentsBtns &&
    prev.otherCommentsBtns === next.otherCommentsBtns &&
    prev.replyVersion === next.replyVersion &&
    prev.isStory === next.isStory &&
    prev.isReels === next.isReels &&
    prev.contentId === next.contentId &&
    prev.onDismissSheet === next.onDismissSheet &&
    prev.onOpenReportSheet === next.onOpenReportSheet &&
    prev.onOpenComments === next.onOpenComments &&
    prev.onCommentMediaPress === next.onCommentMediaPress
  );
});

CommentRow.displayName = 'CommentRow';

export default CommentRow;

