import React from 'react';
import { View } from 'react-native';
import IconButton from 'components/icon-button';
import { Avatar } from 'components/chat/atoms/avatar';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';
import ShareIcon from 'assets/svgs/forward.svg';

export interface ChatProfileHeroProps {
  onBack: () => void;
  onShare: () => void;
  displayAvatar: string;
  displayName: string;
  statusText: string;
}

export function ChatProfileHero({
  onBack,
  onShare,
  displayAvatar,
  displayName,
  statusText,
}: ChatProfileHeroProps) {
  return (
    <>
      <View className="flex-row items-center justify-between px-5 pt-5">
        <View className="flex-row items-center flex-1">
          <IconButton onPress={onBack}>
            <ArrowLeftIcon color="white" width={24} height={24} />
          </IconButton>
        </View>
        <IconButton onPress={onShare}>
          <ShareIcon color="white" width={30} height={30} />
        </IconButton>
      </View>

      <View className="items-center">
        <Avatar uri={displayAvatar} size={80} name={displayName} />
        <TextPrimary className="text-xl text-white text-center font-medium mt-8">
          {displayName}
        </TextPrimary>
        <TextSecondary className="text-[15px] text-gray-21 mt-2">
          {statusText}
        </TextSecondary>
      </View>
    </>
  );
}
