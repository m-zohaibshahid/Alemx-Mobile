import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

function Checkbox({
  checked,
  setChecked
}: {
  checked: boolean;
  setChecked: (checked: boolean) => void;
}) {
  return (
    <TouchableOpacity
      className={`rounded-full w-[22px] h-[22px]  border-[1px] items-center justify-center ${
        checked ? ' border-red' : ' border-[#fff6]'
      }`}
      onPress={() => setChecked(!checked)}>
      {checked && (
        <View className='w-3 h-3 rounded-full bg-red border-2 border-red'></View>
      )}
    </TouchableOpacity>
  );
}

export default Checkbox;
