import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { TokenIcon } from '../atoms';
import RightArrowIcon from 'assets/svgs/arrow-right-icon.svg';
interface TokenSelectorCardProps {
  symbol: string;
  label: string;
  subtext: string;
  onPress: () => void;
}

export function TokenSelectorCard({
  symbol,
  label,
  subtext,
  onPress,
}: TokenSelectorCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="rounded-xl bg-[#181A2A] px-4 py-[10px] flex-row items-center justify-between mt-0"
      activeOpacity={0.7}
    >
      <View className="flex-row items-center">
        <TokenIcon symbol={symbol} size={20} />
        <View className="ml-4">
          <Text className="text-white text-[16px] font-regular">{label}</Text>
          <Text className="text-[#FFFFFF99] text-[13px] mt-0.5">{subtext}</Text>
        </View>
      </View>   
      <RightArrowIcon />
    </TouchableOpacity>
  );
}
