import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import ArrowRightIcon from 'assets/svgs/Forward-grey.svg';

interface StatCardProps {
  title: string;
  value: string | number | undefined;
  percentage: string | number | undefined;
  isPositive?: boolean;
  onPress?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  percentage,
  onPress
}) => {
  const numericPercentage = typeof percentage === 'string' ? parseFloat(percentage.replace('%', '')) : percentage || 0;
  const percentageColor = numericPercentage >= 0 ? 'text-[#4ADE80]' : 'text-[#F87171]';

  return (
    <TouchableOpacity
      className="flex-1 bg-[#181A2A] rounded-3xl p-5 my-2 min-h-[140px]"
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between mb-6">
        <Text className="text-[#7C7E8C] text-[15px] font-inter-regular">{title}</Text>
        <ArrowRightIcon width={16} height={16} color="#7C7E8C" />
      </View>
      <Text className={`${percentageColor} text-[15px] font-inter-regular mt-3 mb-1`}>
        {percentage}
      </Text>
      <Text className="text-white text-[24px] font-inter-bold mt-1 leading-none">{value}</Text>
    </TouchableOpacity>
  );
};

export default StatCard;
