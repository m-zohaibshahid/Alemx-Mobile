import React, { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { smileData } from 'components/post-controllers/smile-data';

interface StoryEmojiPickerProps {
  visible: boolean;
  onClose: () => void;
  onEmojiPress: (emoji: string) => void;
}

const StoryEmojiPicker = memo<StoryEmojiPickerProps>(({
  visible,
  onClose,
  onEmojiPress
}) => {
  const handleEmojiPress = useCallback((emoji: string) => {
    onEmojiPress(emoji);
  }, [onEmojiPress]);

  if (!visible) return null;

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onClose}
      className='w-full h-full absolute bg-[#00000059] z-40 justify-center items-center'>
      <View className='flex-row flex-wrap mx-[65px]'>
        {smileData.map((item, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => handleEmojiPress(item)}>
            <Text className='text-[24px] m-2'>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </TouchableOpacity>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.visible === nextProps.visible
  );
});

StoryEmojiPicker.displayName = 'StoryEmojiPicker';

export default StoryEmojiPicker;

