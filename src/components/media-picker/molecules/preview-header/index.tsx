import React from 'react';
import { View, Pressable } from 'react-native';
import { Platform } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import ArrowUpIcon from 'assets/svgs/arrow-up-tiny.svg';

interface PreviewHeaderProps {
  onBack: () => void;
  title: string;
  badgeCount?: number | null;
}

export function PreviewHeader({
  onBack,
  title,
  badgeCount,
}: PreviewHeaderProps) {
  return (
    <View
      className="flex-row items-center justify-between px-4 pb-3 bg-blue-5"
      style={{
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
      }}
    >
      <Pressable className="p-2" onPress={onBack}>
        <ArrowUpIcon width={20} height={20} color="#FFFFFF66" />
      </Pressable>
      <TextPrimary
        className="text-base font-normal text-gray-21 flex-1 text-left ml-2"
        numberOfLines={1}
      >
        {title}
      </TextPrimary>
      {badgeCount != null && badgeCount > 0 ? (
        <View className="w-6 h-6 rounded-xl bg-white justify-center items-center min-w-[24px]">
          <TextPrimary className="text-xs font-semibold text-black">
            {badgeCount}
          </TextPrimary>
        </View>
      ) : (
        <View className="w-6" />
      )}
    </View>
  );
}
