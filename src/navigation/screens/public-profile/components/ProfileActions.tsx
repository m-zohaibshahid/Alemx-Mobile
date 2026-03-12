import React, { memo, Fragment } from 'react';
import { View, Platform, TouchableOpacity } from 'react-native';
import PublicProfileFollowButton from '../follow';
import PublicProfileChatButton from '../chat';
import DollarCircle from 'assets/svgs/dollar-circle.svg';
import { showInfoToast } from 'lib/utils/toast';

interface ProfileActionsProps {
  userId: string;
  username: string;
  nickname?: string | null;
  profilePhoto?: string | null;
  isFollowing: boolean;
  isMessageNotAllowed: boolean;
  isPrivate: boolean;
  messageText: string;
  isPeriorityMessage: boolean;
  handleOpenSafetyTip: () => void;
}

const ProfileActions = memo<ProfileActionsProps>(({
  userId,
  username,
  nickname,
  profilePhoto,
  isFollowing,
  isMessageNotAllowed,
  isPrivate,
  messageText,
  isPeriorityMessage,
  handleOpenSafetyTip,
}) => {
  const displayName = (nickname && nickname.trim()) ? nickname : (username || '');
  return (
    <View
      className={`flex-row items-center justify-center mt-6`}
      style={{
        gap: Platform.OS === 'ios' ? 24 : 12
      }}
    >
      <PublicProfileFollowButton
        userId={userId}
        username={username}
        isFollowing={isFollowing}
        isMessageNotAllowed={isMessageNotAllowed}
        isPrivate={isPrivate}
      />
      {messageText !== 'false' && (
        <View>
          <PublicProfileChatButton
            userId={userId}
            messageBtnText={messageText}
            displayName={displayName}
            avatar={profilePhoto ?? undefined}
            isPeriorityMessage={isPeriorityMessage}
          />
        </View>
      )}
      <TouchableOpacity onPress={handleOpenSafetyTip}>
        <View className={`w-11 h-[42px] border flex-row items-center justify-center
         border-gray-10 rounded-lg mb-2  relative top-1  right-[10px]
          ${Platform.OS === 'android' ? 'mr-4 ml-2' : ''}
          ${isMessageNotAllowed ? 'right-[4px] h-[44px]' : 'right-[10px]'}`}>
          <DollarCircle />
        </View>
      </TouchableOpacity>
    </View>
  );
});

ProfileActions.displayName = 'ProfileActions';

export default ProfileActions;

