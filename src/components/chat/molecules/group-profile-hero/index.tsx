import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import IconButton from 'components/icon-button';
import { Avatar } from 'components/chat/atoms/avatar';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import ArrowLeftIcon from 'assets/svgs/back_white_arrow.svg';

export interface GroupProfileHeroProps {
  onBack: () => void;
  onEdit?: () => void;
  displayAvatar: string;
  displayName: string;
  memberCountDisplay: number;
  showEditButton: boolean;
}

export function GroupProfileHero({
  onBack,
  onEdit,
  displayAvatar,
  displayName,
  memberCountDisplay,
  showEditButton,
}: GroupProfileHeroProps) {
  return (
    <>
      <View className="flex-row items-center justify-between px-5 pt-5">
        <View className="flex-row items-center flex-1">
          <IconButton onPress={onBack}>
            <ArrowLeftIcon color="white" width={24} height={24} />
          </IconButton>
        </View>
        {showEditButton && onEdit && (
          <TouchableOpacity onPress={onEdit} activeOpacity={0.7}>
            <TextPrimary className="text-base text-white">Edit</TextPrimary>
          </TouchableOpacity>
        )}
      </View>

      <View className="items-center">
        <Avatar uri={displayAvatar} size={80} isGroup name={displayName} />
        <TextPrimary className="text-xl text-white text-center font-medium mt-6">
          {displayName}
        </TextPrimary>
        <TextSecondary className="text-[15px] text-gray-21 mt-1 text-center">
          {memberCountDisplay} {memberCountDisplay === 1 ? 'member' : 'members'}
        </TextSecondary>
      </View>
    </>
  );
}
