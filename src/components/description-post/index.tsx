import React from 'react';
import {View, TextInput} from 'react-native';

const DescriptionPost = ({
  value,
  handleChange,
  st,
  isFree,
}: {
  value: string;
  handleChange: (value: string, isFree: boolean) => void;
  st: string;
  isFree: boolean;
}) => {
  return (
    <TextInput
      value={value}
      onChangeText={value => handleChange(value, isFree)}
      placeholder="Enter description"
      multiline={true}
      numberOfLines={4}
      className={`border border-gray-2 rounded-lg text-sm placeholder-gray-400 px-5 py-[17px] bg-primary-bg font-inter font-normal text-lm-primary min-h-[130px] mx-4 ${st}`}
      placeholderTextColor="#ffffff4d"
      style={{textAlignVertical: 'top'}}
    />
  );
};

export default DescriptionPost;
