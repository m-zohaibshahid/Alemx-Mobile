import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import EmojiIcon from 'assets/svgs/emoji-smile.svg';
import { COLORS } from 'lib/colors';

interface MessageTextInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onContentSizeChange?: (event: any) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onEmojiPress?: () => void;
  onSubmitEditing?: () => void;
  inputRef: React.RefObject<TextInput | null>;
  hasLineBreak: boolean;
  isFocused?: boolean;
  placeholder?: string;
}

export function MessageTextInput({
  value,
  onChangeText,
  onContentSizeChange,
  onFocus,
  onBlur,
  onEmojiPress,
  onSubmitEditing,
  inputRef,
  hasLineBreak,
  isFocused = false,
  placeholder = 'Write a message...',
}: MessageTextInputProps) {
  return (
    <View
      className="flex-1 flex-row items-center min-h-[38px] max-h-[140px] px-1.5 border rounded-[16px]"
      style={{
        backgroundColor: COLORS.searchInputBg,
        borderWidth: 1,
        borderColor: isFocused ? COLORS.blue90 : '#2B2E43',
      }}
    >
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        onContentSizeChange={onContentSizeChange}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder}
        placeholderTextColor={COLORS.gray50}
        className="flex-1 leading-[18px] text-white text-[16px] font-inter font-regular px-2"
        multiline
        maxLength={1000}
        onSubmitEditing={onSubmitEditing}
        blurOnSubmit={false}
      />
      <TouchableOpacity
        style={{
          alignSelf: hasLineBreak ? 'flex-end' : 'center',
          bottom: hasLineBreak ? 10 : 0,
          right: hasLineBreak ? 5 : 0,
        }}
        onPress={onEmojiPress}
        activeOpacity={0.7}
        className="ml-2"
      >
        <EmojiIcon color="white" width={18} height={18} />
      </TouchableOpacity>
    </View>
  );
}
