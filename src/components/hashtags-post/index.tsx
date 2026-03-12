import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { TouchableOpacity } from 'react-native';
import Plus from 'assets/svgs/plus.svg';
import LightClosePlus from 'assets/svgs/lightClosePlus.svg';

const HashtagsPost = ({
  st,
  value,
  handleAddHashtag,
  removeHashtagByIndex
}: {
  st: string;
  value: string[];
  handleAddHashtag: (value: string) => void;
  removeHashtagByIndex: (value: number) => void;
}) => {
  const [newHashtag, setNewHashtag] = useState<string>('');

  return (
    <View className={`mx-4 ${st}`}>
      <Text className='text-sm font-inter font-normal text-gray-5'>
        Hashtags
      </Text>
      <View className='w-full bg-primary-bg border border-gray-2 py-3 px-4 rounded-lg mt-2 h-12 flex flex-row justify-between items-center'>
        <TextInput
          className=' w-full max-w-[300px] h-11 text-sm font-inter font-normal text-lm-primary'
          placeholder='Type here to add a hashtag'
          placeholderTextColor='#ffffff4d'
          value={newHashtag}
          onChangeText={text => setNewHashtag(text)}
        />
        {value.length < 10 && (
          <TouchableOpacity
            onPress={() => {
              if (newHashtag !== '') {
                handleAddHashtag(newHashtag);
                setNewHashtag('');
              }
            }}>
            <Plus width={12} height={12} />
          </TouchableOpacity>
        )}
      </View>
      <View className='flex flex-row flex-wrap items-center mt-1'>
        {value.map((item, index) => (
          <View className='flex flex-row y-[5.5px] px-[12px] pr-[8px] bg-blue-3 mr-2 rounded h-7 items-center mt-2'>
            <Text
              key={index}
              className='mr-1 text-sm font-inter font-normal text-lm-primary'>
              #{item}
            </Text>
            <TouchableOpacity onPress={() => removeHashtagByIndex(index)}>
              <LightClosePlus />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );
};

export default HashtagsPost;
