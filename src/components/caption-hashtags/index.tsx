import React from 'react';
import { Text, View } from 'react-native';

function CaptionWithHashtags({ caption }: { caption: string }) {
  if (!caption) return <Text className='text-gray-20'>Write a caption</Text>;

  const parts = caption.split(/(#\w+)/g);

  return (
    <Text className='font-inter font-normal text-[15px] text-lm-primary'>
      {parts.map((part, index) => {
        if (part.startsWith('#')) {
          return (
            <Text
              key={index}
              className='text-red-8 font-inter font-normal text-[15px]'>
              {part}
            </Text>
          );
        }
        return <Text key={index}>{part}</Text>;
      })}
    </Text>
  );
}

export default CaptionWithHashtags;
