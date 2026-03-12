import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import type { CommentsItemData } from './comment-types';
import CloseIcon from 'assets/svgs/lightClosePlus.svg';

interface CommentBannersProps {
  activeReplyUser: { id: number; name: string } | null;
  activeEditComment: CommentsItemData | null;
  onCloseActiveReplyUser: () => void;
  onCloseEditComment: () => void;
}

const CommentBanners = React.memo(({
  activeReplyUser,
  activeEditComment,
  onCloseActiveReplyUser,
  onCloseEditComment
}: CommentBannersProps) => {
  return (
    <>
      {activeReplyUser && (
        <View className='h-[38px] bg-[#2B2C34] mx-4 rounded-lg flex-row items-center justify-between px-4 mb-2'>
          <Text className='font-inter text-[15px] font-normal text-gray-5'>
            Replying to {activeReplyUser?.name}
          </Text>
          <TouchableOpacity
            onPress={onCloseActiveReplyUser}
            activeOpacity={0.7}>
            <CloseIcon width={18} height={18} color='white' />
          </TouchableOpacity>
        </View>
      )}
      {activeEditComment && (
        <View className='h-[38px] bg-[#2B2C34] mx-4 rounded-lg flex-row items-center justify-between px-4 mb-2'>
          <Text className='font-inter text-[15px] font-normal text-gray-5'>
            Edit comment
          </Text>
          <TouchableOpacity onPress={onCloseEditComment} activeOpacity={0.7}>
            <CloseIcon width={18} height={18} color='white' />
          </TouchableOpacity>
        </View>
      )}
    </>
  );
});

CommentBanners.displayName = 'CommentBanners';

export default CommentBanners;

