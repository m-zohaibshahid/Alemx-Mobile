import React, { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { IS_IOS } from 'lib/constants/platform';
import IconButton from 'components/icon-button';
import UserAvatar from 'components/avatar/user';
import BackArrowIcon from 'assets/svgs/backArrowIcon.svg';
import CloseIcon from 'assets/svgs/close-reels.svg';
import NoValumeIcon from 'assets/svgs/no-sound-icon.svg';
import ValumeIcon from 'assets/svgs/sound-icon.svg';
import PointsIcon from 'assets/svgs/points.svg';
import type { User } from 'types/base/User';
import type { ActiveStoryData } from '../index';

interface StoryHeaderProps {
  release: boolean;
  preview: boolean;
  user: User | null;
  ownerUser: User | null;
  activeStory: ActiveStoryData | null;
  hasMusicForCurrent: boolean;
  isMuted: boolean;
  reel: any;
  onClose: () => void;
  onMuteToggle: () => void;
  onMenuPress: () => void;
  onOtherUserMenuPress: () => void;
  onUnfollow: () => void;
  getTimeAgo: (timestamp: any) => string;
}

const StoryHeader = memo<StoryHeaderProps>(({
  release,
  preview,
  user,
  ownerUser,
  activeStory,
  hasMusicForCurrent,
  isMuted,
  reel,
  onClose,
  onMuteToggle,
  onMenuPress,
  onOtherUserMenuPress,
  onUnfollow,
  getTimeAgo
}) => {
  const navigation = useNavigation();
  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleMuteToggle = useCallback(() => {
    onMuteToggle();
  }, [onMuteToggle]);

  const handleMenuPress = useCallback(() => {
    onMenuPress();
  }, [onMenuPress]);

  const handleOtherUserMenuPress = useCallback(() => {
    onOtherUserMenuPress();
  }, [onOtherUserMenuPress]);

  const handleRedirectToProfile = useCallback(() => {
    const authorId = user?.user_id || user?.id;
    if (!authorId) return;

    console.log('🔗 [STORY_HEADER] Redirecting to profile:', {
      authorId,
      nickname: user?.nickname,
      myId: ownerUser?.user_id || ownerUser?.id
    });

    navigation.navigate('PublicProfile', {
      screen: 'Profile',
      params: {
        id: authorId,
      },
    });
  }, [navigation, user?.user_id, user?.id, ownerUser?.user_id, ownerUser?.id]);


  const handleUnfollow = useCallback(() => {
    onUnfollow();
  }, [onUnfollow]);

  return (
    <View
      className={`absolute ${
        IS_IOS
          ? 'top-[41px]'
          : preview
            ? 'top-[41px]'
            : release
              ? 'top-[71px]'
              : 'top-[16px]'
      } w-full flex-row h-11 items-center px-4 justify-between z-50`}
    >
      {/* LEFT SIDE: back arrow + user info */}
      <View className='flex-row items-center flex-1'>
        {/* Back arrow replaces old X close icon */}
        <IconButton onPress={handleClose}>
          {release ? (
            <BackArrowIcon width={20} height={20} color='white' />
          ) : (
            <CloseIcon width={24} height={24} color='white' />
          )}
        </IconButton>

        {release && (
          <View className='flex-row items-center ml-3 flex-1 min-w-0 pl-4'>
            <TouchableOpacity
              onPress={handleRedirectToProfile}
              className='flex-row items-center flex-shrink-0'
            >
              <UserAvatar
                category={'GRAY'}
                className='w-[28px] h-[28px] rounded-full'
                source={{ uri: user?.profile_photo }}
              />
            </TouchableOpacity>
            <View className='ml-2 flex-row items-center flex-1 min-w-0 flex-wrap'>
              <TouchableOpacity
                onPress={handleRedirectToProfile}
                className='flex-row items-center flex-shrink-0'
              >
                <Text className='font-int-regular text-sm font-normal text-lm-primary' numberOfLines={1}>
                  {user?.nickname || ''}
                </Text>
              </TouchableOpacity>
              {(() => {
                const isOwnStory =
                  user?.user_id &&
                  ownerUser?.user_id &&
                  user.user_id === ownerUser.user_id;
                if (!isOwnStory && user?.user_id && ownerUser?.user_id) {
                  return (
                    <TouchableOpacity
                      onPress={handleUnfollow}
                      className='ml-2 px-2.5 h-7 rounded-xl border border-[#ffffff33] justify-center flex-shrink-0'
                    >
                      <Text className='font-int-regular text-xs font-normal text-lm-primary'>
                        Unfollow
                      </Text>
                    </TouchableOpacity>
                  );
                }
                return null;
              })()}
              <Text className='ml-2 font-inter text-xs font-normal text-gray-5 flex-shrink-0' numberOfLines={1}>
                {getTimeAgo(activeStory?.created)}
              </Text>
            </View>
          </View>
        )}

        {!release && hasMusicForCurrent && (
          <IconButton onPress={handleMuteToggle} className='ml-2'>
            {isMuted ? <NoValumeIcon /> : <ValumeIcon />}
          </IconButton>
        )}
      </View>

      {/* RIGHT SIDE: 3-dot menu */}
      {release && (
        <View className='ml-2'>
          {user?.user_id === ownerUser?.user_id ? (
            <IconButton className='rotate-180' onPress={handleMenuPress}>
              <PointsIcon color='white' />
            </IconButton>
          ) : (
            <IconButton className='rotate-180' onPress={handleOtherUserMenuPress}>
              <PointsIcon color='white' />
            </IconButton>
          )}
        </View>
      )}
    </View>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.release === nextProps.release &&
    prevProps.preview === nextProps.preview &&
    prevProps.user?.user_id === nextProps.user?.user_id &&
    prevProps.ownerUser?.id === nextProps.ownerUser?.id &&
    prevProps.activeStory?.content?.id === nextProps.activeStory?.content?.id &&
    prevProps.hasMusicForCurrent === nextProps.hasMusicForCurrent &&
    prevProps.isMuted === nextProps.isMuted &&
    prevProps.reel === nextProps.reel
  );
});

StoryHeader.displayName = 'StoryHeader';

export default StoryHeader;
