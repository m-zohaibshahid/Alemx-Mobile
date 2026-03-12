import React from 'react';
import { Text, TouchableOpacity } from 'react-native';

interface FilterTabProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

const FilterTab: React.FC<FilterTabProps> = ({ label, isActive, onPress }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className={`flex-1 mx-0.5 py-2 rounded-xl ${isActive ? 'bg-[#181A2A]' : 'bg-transparent'}`}
    >
      <Text className={`font-inter-medium text-[15px] text-center ${isActive ? 'text-white' : 'text-[#7C7E8C]'}`}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default FilterTab;
