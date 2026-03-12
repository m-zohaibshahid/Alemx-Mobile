import { useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import IconButton from 'components/icon-button';
import ReplyCommentTagText from 'components/ReplyCommentTagText';
import UserAvatar from 'components/avatar/user';
import PopupButtons from 'components/popup-buttons';
import { MenuSheetButtonProps } from 'components/menu-sheet-button';
import { formatDateReelsComments, timeAgo } from 'lib/utils/date';

import type {
  CommentsItemData,
  ReplyCommentsData
} from 'components/comments';
import { normalizeCommentMedia } from '../comments/comment-utils';
import type { ReplyCommentItemData } from './comment-reels-types';

import HeartIcon from 'assets/svgs/heart.svg';
import HeartFullIcon from 'assets/svgs/heartFull.svg';


interface ReplyReelsItemProps {
  reply: ReplyCommentItemData;
  handleLikeReplyCommentsToggle: (replyId: number, is_liked: boolean, commentId?: number) => void;
  handleRedirectToProfileUser: (value: string) => void;
  handleOnLongPress: (value: CommentsItemData, commentId?: number) => void;
  handleOnPress: () => void;
  activeCommentMenu: CommentsItemData | null;
  setReplyComments: (value: ReplyCommentsData[]) => void;
  commentId: number;
  myCommentsBtns: MenuSheetButtonProps[];
  otherCommentsBtns: MenuSheetButtonProps[];
  toUserReply: string;
}

function ReplyReelsItem({
  reply,
  handleLikeReplyCommentsToggle,
  handleRedirectToProfileUser,
  handleOnLongPress,
  handleOnPress,
  activeCommentMenu,
  commentId,
  myCommentsBtns,
  otherCommentsBtns,
  toUserReply
}: ReplyReelsItemProps) {
  const mediaUrl = useMemo(
    () => normalizeCommentMedia(reply?.reply_media),
    [reply?.reply_media]
  );

  const transformedData = useMemo(
    () => ({
      id: reply?.id, // Always use reply.id, never fallback to comment_id
      created_at: reply?.created_at,
      comment_text: reply?.reply_text,
      reply_count: 0,
      user_id: reply?.user_id,
      likes_count: reply?.likes_count || 0,
      user_photo: reply?.user_photo,
      nickname: reply?.nickname,
      is_liked: reply?.is_liked,
      comment_id: reply?.comment_id,
      username: reply?.username || reply?.user_name || '',
      comment_media: reply?.reply_media,
      is_my_comment: reply?.is_my_comment,
      mentions: reply?.mentions || {}
    }),
    [reply]
  );

  function customHandleOnLongPress() {
    if (reply) {
      handleOnLongPress(transformedData as CommentsItemData, commentId);
    }
  }

  return (
    <View className='flex-row items-start relative py-1 mr-4 mt-2 px-0'>
      {/* Avatar */}
      <TouchableOpacity
        onPress={() => handleRedirectToProfileUser(reply.user_id)}>
        <UserAvatar
          category={'GRAY'}
          className='w-9 h-9'
          source={{ 
            uri: Array.isArray(reply?.user_photo) 
              ? reply.user_photo[0] 
              : reply?.user_photo 
          }}
        />
      </TouchableOpacity>
      
      {/* Reply Content */}
      <View className='flex-1 ml-2.5'>
        <TouchableOpacity
          activeOpacity={1}
          onLongPress={customHandleOnLongPress}
          onPress={handleOnPress}>
          {/* Username */}
          <TouchableOpacity
            onPress={() => handleRedirectToProfileUser(reply.user_id)}>
            <Text className='font-inter text-sm font-normal text-lm-primary'>
              {reply?.nickname}
            </Text>
          </TouchableOpacity>
          
          {/* Reply Media */}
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
          
          {/* Reply Text */}
          {reply.reply_text && !reply.reply_text.startsWith('stck/') && (
            <ReplyCommentTagText
              item={{
                ...reply,
                mentions: reply?.mentions || {}
              } as any}
              handleRedirectToProfileUser={handleRedirectToProfileUser}
              isReels
            />
          )}
          
          {reply.reply_text && reply.reply_text.startsWith('stck/') && (
            <FastImage
              className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
              source={{
                uri: reply.reply_text?.split('stck/')?.[1],
                priority: FastImage.priority.normal
              }}
              resizeMode={FastImage.resizeMode.cover}
            />
          )}
          
          {/* Actions Row */}
          <View className='flex-row items-center mt-1'>
            <View className='flex-row items-center'>
              <Text className='font-inter text-xs font-normal text-gray-5'>
                {timeAgo(reply.created_at)}
              </Text>
              <TouchableOpacity
                className='ml-4'
                onPress={() => handleOnLongPress(transformedData as CommentsItemData, commentId)}>
                <Text className='font-inter text-xs font-normal text-gray-100'>
                  Reply
                </Text>
              </TouchableOpacity>
            </View>
            
            <View className='flex-row items-center justify-end flex-1 ml-6'>
              <TouchableOpacity
                className='flex-row items-center'
                onPress={() =>
                  handleLikeReplyCommentsToggle(
                    reply?.id,
                    reply?.is_liked,
                    commentId
                  )
                }>
                {reply?.is_liked ? (
                  <HeartFullIcon width={14} height={14} />
                ) : (
                  <HeartIcon width={14} height={14} />
                )}
                <Text className='font-inter text-xs font-normal text-gray-5 ml-1'>
                  {reply.likes_count}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </View>
      
      {/* Popup Menu */}
      <PopupButtons
        isOpen={activeCommentMenu?.id === reply.comment_id}
        st='top-[15px] right-[60px] w-[122px] h-auto'
        data={reply?.is_my_comment ? myCommentsBtns : otherCommentsBtns}
        styles={{ rowGap: 8 }}
      />
    </View>
  );
}

export default ReplyReelsItem;
