import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Platform } from 'react-native';
import SendIcon from 'assets/svgs/send.svg';
import BackArrowIcon from 'assets/svgs/backArrowIcon.svg';

interface CaptionSendBarProps {
  caption: string;
  onCaptionChange: (text: string) => void;
  onContentSizeChange?: (event: any) => void;
  onBack: () => void;
  onSend: () => void;
  rightAccessory?: React.ReactNode;
}

export function CaptionSendBar({
  caption,
  onCaptionChange,
  onContentSizeChange,
  onBack,
  onSend,
  rightAccessory,
}: CaptionSendBarProps) {
  return (
    <View
      className="flex-row items-center px-4 pt-3 bg-blue-5"
      style={{
        paddingBottom: Platform.OS === 'ios' ? 34 : 16,
      }}
    >
      <TouchableOpacity
        className="w-[38px] h-[38px] rounded-[22px] bg-gray-2 justify-center items-center mr-3 self-end"
        onPress={onBack}
      >
        <BackArrowIcon width={20} height={20} color="#FFFFFF" />
      </TouchableOpacity>
      <View className="flex-1 flex-row items-center bg-blue-2 rounded-2xl border border-gray-2 px-4 py-1.5 mr-3 min-h-11 max-h-[140px]">
        <TextInput
          className="flex-1 text-white text-base py-0 mr-2"
          style={{ paddingVertical: 0 }}
          placeholder="Add a caption..."
          placeholderTextColor="#8E8E93"
          value={caption}
          onChangeText={onCaptionChange}
          onContentSizeChange={onContentSizeChange}
          multiline
        />
        {rightAccessory}
      </View>
      <TouchableOpacity
        className="w-11 h-11 rounded-[22px] bg-pink60 justify-center items-center self-end"
        onPress={onSend}
      >
        <SendIcon width={24} height={24} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}
