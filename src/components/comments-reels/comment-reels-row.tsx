import React, { memo, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FastImage from 'react-native-fast-image';
import IconButton from 'components/icon-button';
import UserAvatar from 'components/avatar/user';
import CommentTagText from 'components/CommentTagText';
import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import { formatDateReelsComments } from 'lib/utils/date';
import type { CommentsItemData, ReplyCommentsData } from './comment-reels-types';
import { normalizeCommentMedia } from '../comments/comment-utils';
import AnimatedReelsReplies from './replies-reels-wrapper';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';

interface CommentReelsRowProps {
  item: CommentsItemData;
  replyComments: ReplyCommentsData[];
  activeCommentMenuId: number | null;
  userUserId: string | undefined;
  expandedComments: number[];
  onRedirectToProfile: (userId: string) => void;
  onLongPress: (item: CommentsItemData) => void;
  onPress: () => void;
  onReply: (id: number, nickname: string) => void;
  onLike: (id: number) => void;
  onDelete?: (id: number) => void;
  onShowAllReplies: (item: CommentsItemData) => void;
  handleLikeReplyCommentsToggle?: (replyId: number, is_liked: boolean, commentId?: number) => void;
  setReplyComments?: (value: ReplyCommentsData[]) => void;
  activeCommentMenu?: CommentsItemData | null;
  myCommentsBtns?: MenuSheetButtonProps[];
  otherCommentsBtns?: MenuSheetButtonProps[];
  visibleRepliesCount?: Record<number, number>;
  sheetRef?: React.RefObject<any>;
  toggleCommentsReel?: (value: string) => void;
}

const CommentReelsRow = memo<CommentReelsRowProps>(({
  item,
  replyComments,
  activeCommentMenuId,
  userUserId,
  expandedComments,
  onRedirectToProfile,
  onLongPress,
  onPress,
  onReply,
  onLike,
  onDelete,
  onShowAllReplies,
  handleLikeReplyCommentsToggle,
  setReplyComments,
  activeCommentMenu,
  myCommentsBtns = [],
  otherCommentsBtns = [],
  visibleRepliesCount = {},
  sheetRef,
  toggleCommentsReel
}) => {
  const foundReply = replyComments.find(
    reply => reply.comment_id === item.id
  );
  const repliesLength = foundReply ? foundReply.replies.length : 0;

  const handleLike = useCallback(() => {
    onLike(item.id);
  }, [item.id, onLike]);

  const handleReply = useCallback(() => {
    onReply(item.id, item.nickname);
  }, [item.id, item.nickname, onReply]);

  const handleLongPress = useCallback(() => {
    onLongPress(item);
  }, [item, onLongPress]);

  const handleCommentLike = useCallback(() => {
    onLike(item.id);
  }, [item.id, onLike]);

  const handleCommentReply = useCallback(() => {
    onReply(item.id, item.nickname);
  }, [item.id, item.nickname, onReply]);

  const handleCommentDelete = useCallback(async () => {
    if (onDelete) {
      await onDelete(item.id);
    }
  }, [onDelete, item.id]);

  const handleDismissSheet = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
    if (toggleCommentsReel) {
      toggleCommentsReel('');
    }
  }, [sheetRef, toggleCommentsReel]);

  const handleShowAllReplies = useCallback(() => {
    onShowAllReplies(item);
  }, [item, onShowAllReplies]);

  const mediaUrl = useMemo(
    () => normalizeCommentMedia(item.comment_media),
    [item.comment_media]
  );

  return (
    <View
      className={`flex-row items-start rounded-2xl px-4 py-2 ${
        activeCommentMenuId === item.id && 'bg-gray-2'
      }`}>
      <TouchableOpacity
        onPress={() => onRedirectToProfile(item.user_id)}>
        <UserAvatar
          category={'GRAY'}
          className='w-11 h-11'
          source={{ uri: item?.user_photo as string }}
        />
      </TouchableOpacity>
      <View className='flex-row items-start relative mr-[40px] '>
        <View
          className={`${
            foundReply && item.reply_count > repliesLength && 'pb-4'
          } flex-1`}>
          <TouchableOpacity
            activeOpacity={1}
            onLongPress={handleLongPress}
            onPress={onPress}
            className='rounded-2xl pl-3'>
            <View className='flex-row items-center'>
              <TouchableOpacity
                className='flex-row items-center'
                onPress={() => onRedirectToProfile(item.user_id)}>
                <Text className='font-sans font-normal text-sm text-lm-primary'>
                  {item.nickname}
                </Text>
                {item.user_id === userUserId && (
                  <Text className='font-sans font-normal text-[13px] text-gray-5 mt-[2px] ml-[6px]'>
                    Author
                  </Text>
                )}
              </TouchableOpacity>
            </View>
            {mediaUrl ? (
              <FastImage
                className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                source={{
                  uri: mediaUrl,
                  priority: FastImage.priority.normal
                }}
                resizeMode={FastImage.resizeMode.cover}
              />
            ) : null}
            {item.comment_text && (
              <View className='max-w-[95%]'>
                {item.comment_text.startsWith('stck/') ? (
                  <FastImage
                    className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                    source={{
                      uri: item.comment_text?.split('stck/')?.[1],
                      priority: FastImage.priority.normal
                    }}
                    resizeMode={FastImage.resizeMode.cover}
                  />
                ) : (
                  <CommentTagText
                    item={item}
                    handleRedirectToProfileUser={onRedirectToProfile}
                    isReels
                    onLike={handleCommentLike}
                    onReply={handleCommentReply}
                    onDelete={handleCommentDelete}
                    onDismissSheet={handleDismissSheet}
                    commentSheetRef={sheetRef}
                  />
                )}
              </View>
            )}
            <View className='flex-1 flex-row items-center justify-between mt-[7px] w-full min-h-[20px]'>
              <View className='flex-row items-center'>
                <Text className='font-sans font-normal text-[13px] text-gray-5'>
                  {formatDateReelsComments(item?.created_at)}
                </Text>
                <TouchableOpacity
                  className='mx-2'
                  onPress={handleReply}>
                  <Text className='text-lm-primary font-sans text-[13px] font-normal ml-1'>
                    Reply
                  </Text>
                </TouchableOpacity>
              </View>
              <View className='flex-row items-center'>
                {item?.is_liked ? (
                  <IconButton onPress={handleLike}>
                    <HeartFullIcon />
                  </IconButton>
                ) : (
                  <IconButton onPress={handleLike}>
                    <HeartIcon />
                  </IconButton>
                )}
                <Text className='font-sans text-[13px] font-normal text-gray-16 ml-[6px] min-w-[20px]'>
                  {item?.likes_count || ''}
                </Text>
              </View>
            </View>
            <View className='pt-4 flex-row items-center'>
              {!expandedComments.includes(item.id) &&
                item.reply_count !== 0 && (
                  <View className='flex-row items-center justify-between '>
                    <View className='h-[1px] bg-blue-16 flex-1 max-w-[36px]' />
                    <TouchableOpacity
                      className='flex-row items-center mx-2'
                      onPress={handleShowAllReplies}>
                      <Text className='text-lm-primary font-sans text-[13px] font-normal mr-1'>
                        Show all replies ({item.reply_count})
                      </Text>
                      <ArrowDownIcon width={14} height={14} color='#717171' />
                    </TouchableOpacity>
                    <View className='h-[1px] bg-blue-16 flex-1' />
                  </View>
                )}
            </View>
          </TouchableOpacity>
          
            {/* Render Replies outside TouchableOpacity but inside content View - matching post comments structure */}
          {expandedComments.includes(item.id) && 
           handleLikeReplyCommentsToggle && 
           setReplyComments && (
            <AnimatedReelsReplies
              item={item}
              expandedComments={expandedComments}
              visibleRepliesCount={visibleRepliesCount}
              replyComments={replyComments as any}
              setReplyComments={setReplyComments as any}
              handleLikeReplyCommentsToggle={handleLikeReplyCommentsToggle}
              handleRedirectToProfileUser={onRedirectToProfile}
              handleOnLongPress={onLongPress}
              handleOnPress={onPress}
              activeCommentMenu={activeCommentMenu || null}
              myCommentsBtns={myCommentsBtns}
              otherCommentsBtns={otherCommentsBtns}
            />
          )}
        </View>
      </View>
    </View>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.item.is_liked === nextProps.item.is_liked &&
    prevProps.item.likes_count === nextProps.item.likes_count &&
    prevProps.activeCommentMenuId === nextProps.activeCommentMenuId &&
    prevProps.expandedComments.length === nextProps.expandedComments.length &&
    prevProps.expandedComments.includes(prevProps.item.id) === nextProps.expandedComments.includes(nextProps.item.id) &&
    prevProps.replyComments.length === nextProps.replyComments.length
  );
});

CommentReelsRow.displayName = 'CommentReelsRow';

export default CommentReelsRow;

