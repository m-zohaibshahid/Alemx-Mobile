import React from 'react';
import { View, Text } from 'react-native';

interface ProgressBarProps {
  label: string;
  percentage: number | string | undefined;
  color?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ 
  label, 
  percentage, 
  color = '#FF3F5F' 
}) => {
  return (
    <View className="mb-4">
      <View className="flex-row items-center mb-2">
        <Text className="text-white text-sm font-inter-medium flex-1">
          {label}
        </Text>
        <Text className="text-white text-sm font-inter-medium">
          {percentage}%
        </Text>
      </View>
      <View className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <View 
          className="h-full rounded-full"
          style={{ 
            width: `${percentage}%`,
            backgroundColor: color 
          }}
        />
      </View>
    </View>
  );
};

export default ProgressBar;
