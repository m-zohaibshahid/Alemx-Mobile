import React, { memo } from 'react';
import { View, Text } from 'react-native';
import PostLockIcon from 'assets/svgs/postLockIcon.svg';

interface PrivateProfileMessageProps {
  username?: string;
  blockedBy?: boolean;
  isPrivate?: boolean;
}

const PrivateProfileMessage = memo<PrivateProfileMessageProps>(({
  username,
  blockedBy,
  isPrivate
}) => {
  return (
    <View className="items-center px-8 py-6 mb-10">
      <View className="w-16 h-16 items-center justify-center mb-3">
        <PostLockIcon />
      </View>
      <Text className="text-gray-20 text-[24px] font-semibold text-center">
        This is a private profile
      </Text>
      <Text className="text-gray-21 text-base text-center leading-6 mt-3">
        {blockedBy
          ? `${username ?? 'This user'} has restricted access\nto their profile.`
          : isPrivate &&
            `Send ${username ?? 'This user'} a follow request\nto see their profile.`}
      </Text>
    </View>
  );
});

PrivateProfileMessage.displayName = 'PrivateProfileMessage';

export default PrivateProfileMessage;

