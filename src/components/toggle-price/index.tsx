import { PaidContentData } from 'navigation/screens/add-post';
import React from 'react';
import {
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import MinusLightIcon from 'assets/svgs/minusLight.svg';
import PlusLightIcon from 'assets/svgs/plusLight.svg';
import { IS_IOS } from 'lib/constants/platform';

const TogglePrice = ({
  value,
  handleChange,
  handlePlusOrMinus,
  isVisibleBg = true
}: {
  value: number;
  handleChange: (value: string) => void;
  handlePlusOrMinus: (value: '+' | '-') => void;
  isVisibleBg?: boolean;
}) => {
  return (
    <View
      className={`h-10 rounded  flex flex-row items-center px-2  ${
        isVisibleBg && 'bg-primary-bg border border-blue-2'
      }`}
      style={{ columnGap: 8 }}>
      <TouchableOpacity className='w-6' onPress={() => handlePlusOrMinus('-')}>
        <MinusLightIcon />
      </TouchableOpacity>
      <TextInput
        value={`$${value.toFixed(0)}`}
        onChangeText={handleChange}
        placeholder='0'
        keyboardType='numeric'
        className={`rounded-lg text-sm placeholder-gray-400 bg-primary-bg font-inter font-normal text-lm-primary max-w-[45px] items-center ${
          IS_IOS ? 'pb-[2px]' : 'pb-[9px]'
        }`}
        placeholderTextColor='#ffffff4d'
        style={{
          textAlign: 'center',
          textAlignVertical: 'center'
        }}
      />
      <TouchableOpacity className='w-6' onPress={() => handlePlusOrMinus('+')}>
        <PlusLightIcon />
      </TouchableOpacity>
    </View>
  );
};

export default TogglePrice;
