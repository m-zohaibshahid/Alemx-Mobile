import React, { RefObject } from 'react';
import { View, TextInput, } from 'react-native';
import IconButton from 'components/icon-button';
import EmojiIcon from 'assets/svgs/emoji-icon.svg';


interface TextMessageProps {
  textComment: string;
  handleChangeText: (text: string) => void;
  commentRef?: RefObject<TextInput | null>;
  isEmojiPickerShowing?: boolean;
  onEmojiPress?: () => void;
  inputClassName?: string; // optional Tailwind overrides
  containerClassName?: string; // optional Tailwind overrides
}

const TextMessage: React.FC<TextMessageProps> = ({
    textComment,
    handleChangeText,
    commentRef,
    onEmojiPress,
    inputClassName = '',
    containerClassName = '',
}) => {
    return (
        <View
            className={`flex-row flex-1 items-center mb-[10px] bg-[#181A2A] rounded-16 px-4 h-[48px] border border-[#3A3A43] ${containerClassName}`}
        >
            <TextInput
                value={textComment}
                onChangeText={handleChangeText}
                ref={commentRef}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                placeholder="Write a message..."
                placeholderTextColor="#FFFFFF80"
                className={`flex-1 text-white text-[16px] ${inputClassName}`}
            />
            <IconButton className="ml-2" onPress={onEmojiPress}>
                <EmojiIcon />
            </IconButton>
        </View>
    );
};

export default TextMessage;
