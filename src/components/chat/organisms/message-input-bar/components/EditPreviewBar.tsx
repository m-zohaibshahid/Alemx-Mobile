import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import TextPrimary from 'components/typography/text-primary';
import EditIcon from 'assets/svgs/edit.svg';
import CloseIcon from 'assets/svgs/close.svg';

interface EditPreviewBarProps {
  originalMessage: string;
  onCancel: () => void;
}

export function EditPreviewBar({ originalMessage, onCancel }: EditPreviewBarProps) {
  return (
    <>
      <View className="h-px bg-white/10" />
      <View className="flex-row items-center justify-between px-4 pt-3 pb-2">
        <View className="flex-row items-center gap-5">
          <EditIcon width={20} height={20} color="white" />
          <View className="w-[80%] justify-center items-start">
            <TextPrimary className="text-base text-white font-regular">
              Edit Message
            </TextPrimary>
            <TextPrimary
              className="text-sm text-white font-regular text-white/60"
              numberOfLines={1}
            >
              {originalMessage}
            </TextPrimary>
          </View>
        </View>
        <TouchableOpacity onPress={onCancel} activeOpacity={0.7}>
          <CloseIcon width={20} height={20} color="#FFFFFF99" />
        </TouchableOpacity>
      </View>
      <View className="h-px bg-white/10" />
    </>
  );
}
