import React, { memo, useCallback } from 'react';
import { View, TouchableOpacity } from 'react-native';
import IconButton from 'components/icon-button';
import ChatIcon from 'assets/svgs/chat-story.svg';
import HeartIcon from 'assets/svgs/unliked-icon.svg';
import HeartFullIcon from 'assets/svgs/liked-icon.svg';
import ShareIcon from 'assets/svgs/shareIcon.svg';
import DollarIcon from 'assets/svgs/dollar-icon.svg';
import type { User } from 'types/base/User';
import type { ActiveStoryData } from '../index';
import useAppConfig from 'store/useAppConfig';
import { useNavigation } from '@react-navigation/native';

interface StoryActionsProps {
  release: boolean;
  user: User | null;
  ownerUser: User | null;
  activeStory: ActiveStoryData | null;
  currentStoryIndex: number;
  onLikePress: (storyIndex: number) => void;
  onOpenComments: () => void;
  onDonate: () => void;
  onShare: () => void;
  getTouchAreaHeight: () => string;
}

const StoryActions = memo<StoryActionsProps>(({
  release,
  user,
  ownerUser,
  activeStory,
  currentStoryIndex,
  onLikePress,
  onOpenComments,
  onDonate,
  onShare,
  getTouchAreaHeight
}) => {
  const navigation = useNavigation();
  const { configs } = useAppConfig();

  const handleLike = useCallback(() => {
    onLikePress(currentStoryIndex);
  }, [onLikePress, currentStoryIndex]);

  const handleOpenComments = useCallback(() => {
    onOpenComments();
  }, [onOpenComments]);

  const handleDonate = useCallback(() => {
    onDonate();
  }, [onDonate]);

  const handleShare = useCallback(() => {
    onShare();
  }, [onShare]);

  if (!release) return null;

  // Check if current user is viewing another user's story
  // Use user_id for both for consistency (both User objects have user_id)
  const isViewingOtherUserStory = user && ownerUser && user.user_id !== ownerUser.user_id;

  return (
    <View
      className="absolute h-[90%] w-full justify-end top-0"
      pointerEvents="box-none"
      style={{ zIndex: 10, elevation: 10 }}
    >
      <View pointerEvents="box-none">
        {/* {isViewingOtherUserStory && ( */}
          <View className="flex-col items-end pr-4 mr-4" pointerEvents="box-none">
            <TouchableOpacity
              className="flex-col items-center justify-center py-2"
              onPress={handleLike}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              {activeStory?.isLiked ? (
                <HeartFullIcon />
              ) : (
                <HeartIcon width={24} height={22} />
              )}
            </TouchableOpacity>
            <View className="h-3" />
            <TouchableOpacity
              className="flex-col items-center justify-center py-2"
              onPress={handleOpenComments}
            >
              <ChatIcon width={24} height={24} />
            </TouchableOpacity>
            <View className="h-3" />
            <TouchableOpacity
              className="flex-col items-center justify-center py-2"
              onPress={handleShare}
            >
              <ShareIcon />
            </TouchableOpacity>
          </View>
        {/* )} */}
        <View className="w-full flex-row items-center px-[22px] my-5 justify-between">
          {isViewingOtherUserStory ? (
            <IconButton
              onPress={handleDonate}
              className="w-[40px] h-[40px] bg-white-alpha rounded-[50px] border-white-alpha border"
            >
              <DollarIcon />
            </IconButton>
          ) : (
            <View className="w-[40px] h-[40px]" />
          )}

          {/* {!isViewingOtherUserStory && (
            <IconButton onPress={handleShare}>
              <ShareIcon />
            </IconButton>
          )} */}
        </View>
      </View>
    </View>
  );
}, (prevProps, nextProps) => {
  const prevIsOtherUser = prevProps.user && prevProps.ownerUser && prevProps.user.user_id !== prevProps.ownerUser.user_id;
  const nextIsOtherUser = nextProps.user && nextProps.ownerUser && nextProps.user.user_id !== nextProps.ownerUser.user_id;

  return (
    prevProps.release === nextProps.release &&
    prevIsOtherUser === nextIsOtherUser &&
    prevProps.user?.user_id === nextProps.user?.user_id &&
    prevProps.ownerUser?.user_id === nextProps.ownerUser?.user_id &&
    prevProps.activeStory?.content?.id === nextProps.activeStory?.content?.id &&
    prevProps.activeStory?.isLiked === nextProps.activeStory?.isLiked &&
    prevProps.currentStoryIndex === nextProps.currentStoryIndex
  );
});

StoryActions.displayName = 'StoryActions';

export default StoryActions;

