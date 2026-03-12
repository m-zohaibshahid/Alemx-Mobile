import { Text, TouchableOpacity, View } from 'react-native';
import ReplyCommentTagText from 'components/ReplyCommentTagText';
import UserAvatar from 'components/avatar/user';
import { MenuSheetButtonProps } from 'components/menu-sheet-button';

import { timeAgo } from 'lib/utils/date';

import type {
  CommentsItemData,
  ReplyCommentItemData,
  ReplyCommentsData
} from 'components/comments';
import { getCommentMediaType, normalizeCommentMedia } from './comment-utils';

import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import HeartIcon from 'assets/svgs/heart.svg';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
import PlayIcon from 'assets/svgs/play.svg';
import DocumentIcon from 'assets/svgs/document.svg';

const formatFileSize = (bytes?: number) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

interface ReplyItemProps {
  reply: ReplyCommentItemData;
  handleLikeReplyCommentsToggle: (value: number, is_liked: boolean) => void;
  handleRedirectToProfileUser: (value: string) => void;
  handleOnLongPress: (value: CommentsItemData, commentId?: number) => void;
  handleOnPress: () => void;
  activeCommentMenu: CommentsItemData | null;
  setReplyComments: (value: ReplyCommentsData[]) => void;
  commentId: number;
  myCommentsBtns: MenuSheetButtonProps[];
  otherCommentsBtns: MenuSheetButtonProps[];
  handleReply: (id: number, name: string) => void;
  /** When user taps reply attachment: opens same view modal as main comment media */
  onReplyMediaPress?: (url: string, type: 'photo' | 'video' | 'document') => void;
}

function ReplyItem({
  reply,
  handleLikeReplyCommentsToggle,
  handleRedirectToProfileUser,
  handleOnLongPress,
  handleOnPress,
  activeCommentMenu,
  commentId,
  myCommentsBtns,
  otherCommentsBtns,
  handleReply,
  onReplyMediaPress
}: ReplyItemProps) {
  const mediaUrl = normalizeCommentMedia(reply.reply_media);
  const mediaType = mediaUrl ? getCommentMediaType(mediaUrl) : null;
  const isVideoMedia = mediaType === 'video';
  const isDocumentMedia = mediaType === 'document';

  const handleReplyMediaPress = () => {
    if (mediaUrl && onReplyMediaPress) {
      onReplyMediaPress(mediaUrl, getCommentMediaType(mediaUrl));
    }
  };

  function customHandleOnLongPress() {
    if (reply) {
      const data = {
        id: reply?.comment_id,
        created_at: reply?.created_at,
        comment_text: reply?.reply_text,
        reply_count: 0,
        user_id: reply?.user_id,
        likes_count: 0,
        user_photo: reply?.user_photo,
        nickname: reply?.nickname,
        is_liked: reply?.is_liked,
        comment_id: reply?.comment_id,
        username: reply?.username,
        comment_media: reply?.reply_media,
        is_my_comment: reply?.is_my_comment,
        mentions: reply?.mentions
      };

      handleOnLongPress(data as CommentsItemData, commentId);
    }
  }

  return (
    <View className='flex-row items-start relative py-1 mt-2 px-0 ml-5'>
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
          {/* Username with "to" indicator */}
          <TouchableOpacity
            onPress={() => handleRedirectToProfileUser(reply.user_id)}>
            <Text className='font-inter text-sm font-normal text-lm-primary'>
              {reply?.nickname}
              {reply.mentions && Object.keys(reply.mentions).length > 0 && (
                <Text className='font-inter text-sm font-normal text-gray-5'>
                  {' '}to {Object.values(reply.mentions)[0]?.nickname}
                </Text>
              )}
            </Text>
          </TouchableOpacity>

          {/* Reply Text */}
          {reply.reply_text && !reply.reply_text.startsWith('stck/') && (
            <ReplyCommentTagText
              item={reply}
              handleRedirectToProfileUser={handleRedirectToProfileUser}
            />
          )}

          {mediaUrl ? (
            <View className="mt-2.5">
              {/* Photo/Video: only thumbnail. Document: only file metadata box. */}
              {!isDocumentMedia && (
                <TouchableOpacity
                  activeOpacity={1}
                  onPress={handleReplyMediaPress}
                  disabled={!onReplyMediaPress}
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
                  onPress={handleReplyMediaPress}
                  disabled={!onReplyMediaPress}
                  className="flex-row items-center bg-[#1F2028] border border-white/5 p-2 rounded-xl self-start min-w-[150px]">
                  <View className="bg-[#2B2C34] p-1.5 rounded-lg mr-2.5 items-center justify-center">
                    <DocumentIcon width={14} height={14} color="#94A3B8" />
                  </View>
                  <View className="flex-1 pr-1">
                    <Text className="text-white text-[12px] font-medium" numberOfLines={1}>
                      {mediaUrl.split('/').pop()?.split('?')?.[0] || 'Media'}
                    </Text>
                    <Text className="text-gray-5 text-[10px] uppercase">
                      {mediaUrl.split('.').pop()?.split('?')?.[0] || 'FILE'}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          ) : null}

          {/* Actions Row */}
          <View className='flex-row items-center mt-1'>
            <View className='flex-row items-center'>
              <Text className='font-inter text-xs font-normal text-gray-5'>
                {timeAgo(reply.created_at)}
              </Text>
              <TouchableOpacity
                className='ml-4'
                onPress={() => handleReply(commentId, reply.nickname)}>
                <Text className='font-inter text-xs font-normal text-gray-100'>
                  Reply
                </Text>
              </TouchableOpacity>
            </View>

            <View className='flex-row items-center justify-end flex-1 ml-6'>
              <TouchableOpacity
                className='flex-row items-center'
                onPress={() =>
                  handleLikeReplyCommentsToggle(reply?.comment_id, reply?.is_liked)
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
      {/* <PopupButtons
        isOpen={activeCommentMenu?.id === reply.comment_id}
        st='top-[15px] right-[60px] w-[122px] h-auto'
        data={reply?.is_my_comment ? myCommentsBtns : otherCommentsBtns}
        styles={{ rowGap: 8 }}
      /> */}
    </View>
  );
}

export default ReplyItem;
