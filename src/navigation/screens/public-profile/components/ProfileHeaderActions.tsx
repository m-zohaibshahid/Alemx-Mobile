import React, { memo } from 'react';
import { View, TouchableOpacity } from 'react-native';
import IconButton from 'components/icon-button';
import PointsIcon from 'assets/svgs/points.svg';
import NotificationIcon from 'assets/svgs/notification.svg';

interface ProfileHeaderActionsProps {
  isOwner: boolean;
  isFollowing: boolean;
  blockedBy?: boolean;
  isPrivate?: boolean;
  onMenuPress: () => void;
  onNotificationPress: () => void;
}

const ProfileHeaderActions = memo<ProfileHeaderActionsProps>(({
  isOwner,
  isFollowing,
  blockedBy,
  isPrivate,
  onMenuPress,
  onNotificationPress
}) => {
  return (
    <View className='flex-row items-center justify-between gap-5'>
      {!isOwner && !blockedBy && isFollowing && (
        <TouchableOpacity
          className='bg-white-alpha w-10 h-10 rounded-full p-2 items-center justify-center'
          onPress={onNotificationPress}
          accessibilityLabel='Notifications'>
          <NotificationIcon />
        </TouchableOpacity>
      )}
      {!isOwner && !isPrivate && (
        <IconButton
          className='relative bg-white-alpha h-10 w-10 rounded-full border-0'
          onPress={onMenuPress}>
          <PointsIcon color='white' width={24} height={24} />
        </IconButton>
      )}
    </View>
  );
});

ProfileHeaderActions.displayName = 'ProfileHeaderActions';

export default ProfileHeaderActions;

